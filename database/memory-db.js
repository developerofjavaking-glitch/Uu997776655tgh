const mongoose = require('mongoose')

const HEX24_RE = /^[a-f0-9]{24}$/i

const isObjectIdLike = (v) => {
  if (!v || typeof v !== 'object') return false
  if (v instanceof mongoose.Types.ObjectId) return true
  if (v._bsontype === 'ObjectId' || v._bsontype === 'ObjectID') return true
  if (v.buffer && (v.buffer instanceof Uint8Array || Buffer.isBuffer(v.buffer)) && v.buffer.length === 12) return true
  return false
}

const idKey = (v) => {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (v instanceof mongoose.Types.ObjectId) return v.toHexString()
  if (isObjectIdLike(v)) {
    if (typeof v.toHexString === 'function') return v.toHexString()
    if (v.buffer) return Buffer.from(v.buffer).toString('hex')
  }
  if (typeof v === 'object' && v._id !== undefined && v._id !== v) {
    return idKey(v._id)
  }
  return String(v)
}

const toObjectId = (v) => {
  if (v == null) return v
  if (v instanceof mongoose.Types.ObjectId) return new mongoose.Types.ObjectId(v.toHexString())
  const hex = idKey(v)
  if (HEX24_RE.test(hex)) return new mongoose.Types.ObjectId(hex)
  return v
}

const cloneValue = (v, seen = new WeakMap()) => {
  if (v == null || typeof v !== 'object') return v
  if (isObjectIdLike(v)) return toObjectId(v)
  if (v instanceof Date) return new Date(v.getTime())
  if (v instanceof RegExp) return new RegExp(v.source, v.flags)
  if (Buffer.isBuffer(v)) return Buffer.from(v)
  if (v instanceof Uint8Array) return Buffer.from(v)

  if (seen.has(v)) return seen.get(v)

  if (Array.isArray(v)) {
    const arr = []
    seen.set(v, arr)
    for (let i = 0; i < v.length; i++) {
      arr.push(cloneValue(v[i], seen))
    }
    return arr
  }

  const out = {}
  seen.set(v, out)
  for (const [k, val] of Object.entries(v)) {
    if (typeof val === 'function') continue
    out[k] = cloneValue(val, seen)
  }
  return out
}

const snapshotEncode = (v) => {
  if (v == null || typeof v !== 'object') return v
  if (isObjectIdLike(v)) return { __memType: 'ObjectId', value: idKey(v) }
  if (v instanceof Date) return { __memType: 'Date', value: v.toISOString() }
  if (Buffer.isBuffer(v) || v instanceof Uint8Array) {
    return { __memType: 'Buffer', value: Buffer.from(v).toString('base64') }
  }
  if (Array.isArray(v)) return v.map(snapshotEncode)
  const out = {}
  for (const [k, val] of Object.entries(v)) {
    if (typeof val === 'function' || val === undefined) continue
    out[k] = snapshotEncode(val)
  }
  return out
}

const snapshotDecode = (v) => {
  if (v == null || typeof v !== 'object') return v
  if (v.__memType === 'ObjectId' && typeof v.value === 'string') {
    return toObjectId(v.value)
  }
  if (v.__memType === 'Date' && typeof v.value === 'string') {
    return new Date(v.value)
  }
  if (v.__memType === 'Buffer' && typeof v.value === 'string') {
    return Buffer.from(v.value, 'base64')
  }
  if (Array.isArray(v)) return v.map(snapshotDecode)
  const out = {}
  for (const [k, val] of Object.entries(v)) {
    out[k] = snapshotDecode(val)
  }
  return out
}

const getByPath = (obj, path) => {
  if (!obj || !path) return undefined
  const parts = String(path).split('.')
  let cur = obj
  for (const part of parts) {
    if (cur == null) return undefined
    cur = cur[part]
  }
  return cur
}

const setByPath = (obj, path, value) => {
  const parts = String(path).split('.')
  let cur = obj
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i]
    if (cur[p] == null || typeof cur[p] !== 'object' || isObjectIdLike(cur[p]) || cur[p] instanceof Date) {
      cur[p] = {}
    }
    cur = cur[p]
  }
  const last = parts[parts.length - 1]
  if (value === undefined) {
    delete cur[last]
  } else {
    cur[last] = value
  }
}

const deleteByPath = (obj, path) => {
  const parts = String(path).split('.')
  let cur = obj
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i]
    if (cur[p] == null || typeof cur[p] !== 'object') return
    cur = cur[p]
  }
  delete cur[parts[parts.length - 1]]
}

const normalizeVal = (v) => {
  if (isObjectIdLike(v)) return idKey(v)
  if (v && typeof v === 'object' && v._id !== undefined && !(v instanceof Date) && !(v instanceof RegExp)) {
    return idKey(v._id)
  }
  return v
}

const valuesEqual = (a, b) => {
  const na = normalizeVal(a)
  const nb = normalizeVal(b)
  if (na instanceof Date && nb instanceof Date) return na.getTime() === nb.getTime()
  if (na instanceof Date && typeof nb === 'number') return na.getTime() === nb
  if (typeof na === 'number' && nb instanceof Date) return na === nb.getTime()
  return na === nb
}

const comparableVal = (v) => {
  if (v instanceof Date) return v.getTime()
  if (isObjectIdLike(v)) return idKey(v)
  return v
}

const matchesCondition = (actual, cond) => {
  if (
    cond &&
    typeof cond === 'object' &&
    !(cond instanceof Date) &&
    !(cond instanceof RegExp) &&
    !isObjectIdLike(cond)
  ) {
    const ops = Object.keys(cond)
    const isOperatorObj = ops.some((k) => k.startsWith('$'))
    if (isOperatorObj) {
      for (const op of ops) {
        const expected = cond[op]
        if (op === '$ne') {
          if (Array.isArray(actual)) {
            if (actual.some((item) => valuesEqual(item, expected))) return false
          } else if (valuesEqual(actual, expected)) return false
        } else if (op === '$in') {
          const list = Array.isArray(expected) ? expected : []
          if (Array.isArray(actual)) {
            if (!actual.some((item) => list.some((e) => valuesEqual(item, e)))) return false
          } else if (!list.some((e) => valuesEqual(actual, e))) return false
        } else if (op === '$nin') {
          const list = Array.isArray(expected) ? expected : []
          if (Array.isArray(actual)) {
            if (actual.some((item) => list.some((e) => valuesEqual(item, e)))) return false
          } else if (list.some((e) => valuesEqual(actual, e))) return false
        } else if (op === '$gt') {
          if (actual == null || !(comparableVal(actual) > comparableVal(expected))) return false
        } else if (op === '$gte') {
          if (actual == null || !(comparableVal(actual) >= comparableVal(expected))) return false
        } else if (op === '$lt') {
          if (actual == null || !(comparableVal(actual) < comparableVal(expected))) return false
        } else if (op === '$lte') {
          if (actual == null || !(comparableVal(actual) <= comparableVal(expected))) return false
        } else if (op === '$exists') {
          const exists = actual !== undefined
          if (Boolean(expected) !== exists) return false
        } else if (op === '$regex') {
          const re = expected instanceof RegExp
            ? expected
            : new RegExp(expected, cond.$options || '')
          if (!re.test(String(actual || ''))) return false
        } else if (op === '$options') {
          continue
        }
      }
      return true
    }
  }

  if (cond instanceof RegExp) {
    return cond.test(String(actual || ''))
  }

  if (Array.isArray(actual)) {
    return actual.some((item) => valuesEqual(item, cond))
  }

  return valuesEqual(actual, cond)
}

const matchesFilter = (doc, filter = {}) => {
  if (!filter || typeof filter !== 'object') return true
  for (const [key, val] of Object.entries(filter)) {
    if (key === '$or') {
      if (!Array.isArray(val) || !val.some((sub) => matchesFilter(doc, sub))) return false
    } else if (key === '$and') {
      if (!Array.isArray(val) || !val.every((sub) => matchesFilter(doc, sub))) return false
    } else {
      const actual = getByPath(doc, key)
      // Support Mongo-style array element dot-path matching, e.g. { 'editors.user': userId }
      if (actual === undefined && key.includes('.')) {
        const [head, ...rest] = key.split('.')
        const arr = doc[head]
        if (Array.isArray(arr)) {
          const subPath = rest.join('.')
          if (arr.some((item) => matchesCondition(getByPath(item, subPath), val))) {
            continue
          }
          return false
        }
      }
      if (!matchesCondition(actual, val)) return false
    }
  }
  return true
}

const applyDefaultsFromSchema = (schema, target) => {
  if (!schema || !schema.paths) return target
  for (const [pathKey, schemaType] of Object.entries(schema.paths)) {
    if (pathKey === '__v') continue
    if (getByPath(target, pathKey) === undefined && typeof schemaType.defaultValue !== 'undefined') {
      const def = typeof schemaType.defaultValue === 'function'
        ? schemaType.defaultValue.call(target)
        : cloneValue(schemaType.defaultValue)
      if (def !== undefined) setByPath(target, pathKey, def)
    }
  }
  return target
}

const sanitizeInputValue = (schema, key, val) => {
  if (val === undefined) return undefined
  if (val === null) return null
  const schemaPath = schema?.paths?.[key]
  if (schemaPath?.options?.ref && typeof val === 'object' && !isObjectIdLike(val) && val._id) {
    return toObjectId(val._id)
  }
  if ((schemaPath?.instance === 'ObjectId' || schemaPath?.instance === 'ObjectID') && (typeof val === 'string' || isObjectIdLike(val))) {
    return toObjectId(val)
  }
  return cloneValue(val)
}

const applyUpdate = (doc, update, isInsert = false, schema = null) => {
  if (Array.isArray(update)) {
    for (const stage of update) {
      if (stage && stage.$set) {
        for (const [k, v] of Object.entries(stage.$set)) {
          if (v && typeof v === 'object' && v.$ifNull) {
            const [fieldRef, fallback] = v.$ifNull
            const fieldName = typeof fieldRef === 'string' && fieldRef.startsWith('$') ? fieldRef.slice(1) : fieldRef
            const current = getByPath(doc, fieldName)
            setByPath(doc, k, current != null ? current : sanitizeInputValue(schema, k, fallback))
          } else {
            setByPath(doc, k, sanitizeInputValue(schema, k, v))
          }
        }
      }
    }
    doc.updatedAt = new Date()
    return
  }

  const hasOps = Object.keys(update || {}).some((k) => k.startsWith('$'))
  if (!hasOps) {
    for (const [k, v] of Object.entries(update || {})) {
      setByPath(doc, k, sanitizeInputValue(schema, k, v))
    }
    doc.updatedAt = new Date()
    return
  }

  if (update.$set) {
    for (const [k, v] of Object.entries(update.$set)) {
      setByPath(doc, k, sanitizeInputValue(schema, k, v))
    }
  }
  if (isInsert && update.$setOnInsert) {
    for (const [k, v] of Object.entries(update.$setOnInsert)) {
      setByPath(doc, k, sanitizeInputValue(schema, k, v))
    }
  }
  if (update.$inc) {
    for (const [k, v] of Object.entries(update.$inc)) {
      const cur = Number(getByPath(doc, k) || 0)
      setByPath(doc, k, cur + Number(v))
    }
  }
  if (update.$unset) {
    for (const k of Object.keys(update.$unset)) {
      deleteByPath(doc, k)
    }
  }
  if (update.$push) {
    for (const [k, v] of Object.entries(update.$push)) {
      const arr = Array.isArray(getByPath(doc, k)) ? [...getByPath(doc, k)] : []
      if (v && typeof v === 'object' && Array.isArray(v.$each)) {
        arr.push(...v.$each.map((item) => cloneValue(item)))
      } else {
        arr.push(cloneValue(v))
      }
      setByPath(doc, k, arr)
    }
  }
  if (update.$addToSet) {
    for (const [k, v] of Object.entries(update.$addToSet)) {
      const arr = Array.isArray(getByPath(doc, k)) ? [...getByPath(doc, k)] : []
      const items = v && typeof v === 'object' && Array.isArray(v.$each) ? v.$each : [v]
      for (const item of items) {
        if (!arr.some((x) => valuesEqual(x, item))) arr.push(cloneValue(item))
      }
      setByPath(doc, k, arr)
    }
  }
  if (update.$pull) {
    for (const [k, v] of Object.entries(update.$pull)) {
      const arr = Array.isArray(getByPath(doc, k)) ? getByPath(doc, k) : []
      setByPath(doc, k, arr.filter((item) => !matchesCondition(item, v)))
    }
  }
  doc.updatedAt = new Date()
}

const projectDoc = (doc, selectStr) => {
  if (!selectStr || !doc) return { doc: cloneValue(doc), selectedFields: null }
  const fields = String(selectStr).trim().split(/\s+/).filter(Boolean)
  if (!fields.length) return { doc: cloneValue(doc), selectedFields: null }
  const excludeMode = fields.every((f) => f.startsWith('-'))
  if (excludeMode) {
    const out = cloneValue(doc)
    for (const f of fields) deleteByPath(out, f.slice(1))
    return { doc: out, selectedFields: null }
  }
  const out = { _id: toObjectId(doc._id) }
  const selectedFields = new Set(['_id'])
  for (const f of fields) {
    const clean = f.replace(/^[+-]/, '')
    selectedFields.add(clean)
    const val = getByPath(doc, clean)
    if (val !== undefined) setByPath(out, clean, cloneValue(val))
  }
  return { doc: out, selectedFields }
}

const sortDocs = (docs, sortSpec) => {
  if (!sortSpec) return docs
  const entries = typeof sortSpec === 'string'
    ? sortSpec.trim().split(/\s+/).map((f) => [f.replace(/^-/, ''), f.startsWith('-') ? -1 : 1])
    : Object.entries(sortSpec)

  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = comparableVal(getByPath(a, field))
      const bv = comparableVal(getByPath(b, field))
      if (av === bv) continue
      if (av == null) return dir === 1 || dir === 'asc' ? -1 : 1
      if (bv == null) return dir === 1 || dir === 'asc' ? 1 : -1
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      if (cmp !== 0) return (dir === -1 || dir === 'desc') ? -cmp : cmp
    }
    return 0
  })
}

const serializeForDiff = (val) => {
  try {
    return JSON.stringify(snapshotEncode(val))
  } catch (_) {
    return ''
  }
}

function createMemoryModels (collections) {
  const stores = new Map()
  const models = {}
  const changeListeners = new Set()

  const notifyChange = (modelName) => {
    for (const fn of changeListeners) {
      try {
        fn(modelName)
      } catch (_) {}
    }
  }

  for (const [modelName, schema] of Object.entries(collections)) {
    const store = new Map()
    stores.set(modelName, store)

    const wrapDoc = (raw, selectedFields = null) => {
      if (!raw) return null
      const clone = cloneValue(raw)
      if (!clone._id) clone._id = new mongoose.Types.ObjectId()
      else clone._id = toObjectId(clone._id)

      let baseline = serializeForDiff(clone)

      Object.defineProperty(clone, '_refreshBaseline', {
        enumerable: false,
        configurable: true,
        value () {
          baseline = serializeForDiff(this)
        }
      })

      Object.defineProperty(clone, 'id', {
        enumerable: false,
        configurable: true,
        get () { return this._id != null ? idKey(this._id) : undefined }
      })

      Object.defineProperty(clone, 'constructor', {
        enumerable: false,
        configurable: true,
        value: MemoryModel
      })

      Object.defineProperty(clone, 'isSelected', {
        enumerable: false,
        configurable: true,
        value (field) {
          if (!selectedFields) return true
          return selectedFields.has(field)
        }
      })

      Object.defineProperty(clone, 'isModified', {
        enumerable: false,
        configurable: true,
        value () {
          return serializeForDiff(this) !== baseline
        }
      })

      Object.defineProperty(clone, 'toObject', {
        enumerable: false,
        configurable: true,
        value () {
          return cloneValue(this)
        }
      })

      Object.defineProperty(clone, 'toJSON', {
        enumerable: false,
        configurable: true,
        value () {
          return cloneValue(this)
        }
      })

      Object.defineProperty(clone, 'save', {
        enumerable: false,
        configurable: true,
        value: async function () {
          const now = new Date()
          const key = idKey(this._id || new mongoose.Types.ObjectId())
          const existingRecord = selectedFields ? store.get(key) : null
          const plain = existingRecord ? cloneValue(existingRecord) : {}

          if (!this.createdAt && !plain.createdAt) this.createdAt = now
          this.updatedAt = now
          plain._id = toObjectId(key)

          for (const [k, v] of Object.entries(this)) {
            if (typeof v === 'function') continue
            // Skip internal transient runtime markers like _defaultLocaleApplied
            if (k.startsWith('_') && k !== '_id') continue
            if (v === undefined) {
              delete plain[k]
              continue
            }
            const schemaPath = schema?.paths?.[k]
            if (
              schemaPath?.options?.ref ||
              k === 'stickerSet' ||
              k === 'inlineStickerSet' ||
              k === 'owner'
            ) {
              plain[k] = v && typeof v === 'object' && v._id !== undefined && !isObjectIdLike(v)
                ? toObjectId(v._id)
                : toObjectId(v)
            } else {
              plain[k] = cloneValue(v)
            }
          }

          // When a projected doc clears a selected field with `undefined`, delete from stored copy too
          if (selectedFields) {
            for (const f of selectedFields) {
              if (getByPath(this, f) === undefined) {
                deleteByPath(plain, f)
              }
            }
            if (this.createdAt) plain.createdAt = cloneValue(this.createdAt)
            if (this.updatedAt) plain.updatedAt = cloneValue(this.updatedAt)
          }

          this._id = plain._id
          store.set(key, plain)
          baseline = serializeForDiff(this)
          notifyChange(modelName)
          return this
        }
      })

      if (schema.methods) {
        for (const [methodName, fn] of Object.entries(schema.methods)) {
          Object.defineProperty(clone, methodName, {
            enumerable: false,
            configurable: true,
            value: fn
          })
        }
      }

      return clone
    }

    function MemoryModel (data = {}) {
      const initial = cloneValue(data || {})
      for (const [k, v] of Object.entries(initial)) {
        initial[k] = sanitizeInputValue(schema, k, v)
      }
      if (!initial._id) initial._id = new mongoose.Types.ObjectId()
      else initial._id = toObjectId(initial._id)
      applyDefaultsFromSchema(schema, initial)
      return wrapDoc(initial)
    }

    const resolvePopulate = (doc, popSpec, isLean = false) => {
      if (!doc || !popSpec) return doc
      const list = Array.isArray(popSpec) ? popSpec : [popSpec]
      for (const spec of list) {
        const pathName = typeof spec === 'string' ? spec : spec.path
        const selectStr = typeof spec === 'object' ? spec.select : null
        const schemaPath = schema.paths?.[pathName]
        const refModelName = (typeof spec === 'object' && spec.model) || schemaPath?.options?.ref
        if (!refModelName || !stores.has(refModelName)) continue
        const refStore = stores.get(refModelName)
        const refId = getByPath(doc, pathName)
        if (!refId) continue
        const target = refStore.get(idKey(refId))
        if (target) {
          const { doc: projected, selectedFields } = projectDoc(target, selectStr)
          setByPath(
            doc,
            pathName,
            isLean ? projected : models[refModelName].hydrate(projected, selectedFields)
          )
        } else {
          setByPath(doc, pathName, null)
        }
      }
      return doc
    }

    const makeQuery = (mode, filterOrId) => {
      const state = {
        selectStr: null,
        populates: [],
        sortSpec: null,
        limitNum: null,
        skipNum: 0,
        isLean: false
      }

      const materialize = (rawDoc) => {
        const { doc: projected, selectedFields } = projectDoc(rawDoc, state.selectStr)
        if (state.isLean) {
          return resolvePopulate(projected, state.populates, true)
        }
        const wrapped = wrapDoc(projected, selectedFields)
        if (state.populates.length > 0) {
          resolvePopulate(wrapped, state.populates, false)
          wrapped._refreshBaseline()
        }
        return wrapped
      }

      const execute = async () => {
        if (mode === 'byId') {
          const targetId = idKey(filterOrId)
          const found = targetId ? (store.get(targetId) || null) : null
          return found ? materialize(found) : null
        }

        let rows = Array.from(store.values()).filter((r) => matchesFilter(r, filterOrId || {}))
        if (state.sortSpec) rows = sortDocs(rows, state.sortSpec)
        if (state.skipNum) rows = rows.slice(state.skipNum)
        if (state.limitNum != null) rows = rows.slice(0, state.limitNum)

        if (mode === 'one') {
          const found = rows[0] || null
          return found ? materialize(found) : null
        }

        return rows.map((r) => materialize(r))
      }

      const q = {
        select (s) { state.selectStr = s; return q },
        populate (p) { state.populates.push(p); return q },
        sort (s) { state.sortSpec = s; return q },
        limit (n) { state.limitNum = n; return q },
        skip (n) { state.skipNum = n; return q },
        lean () { state.isLean = true; return q },
        exec: execute,
        then (resolve, reject) { return execute().then(resolve, reject) },
        catch (reject) { return execute().catch(reject) }
      }
      return q
    }

    MemoryModel.hydrate = (raw, selectedFields = null) => wrapDoc(raw, selectedFields)
    MemoryModel.find = (filter = {}) => makeQuery('many', filter)
    MemoryModel.findOne = (filter = {}) => makeQuery('one', filter)
    MemoryModel.findById = (id) => makeQuery('byId', id)

    MemoryModel.exists = async (filter = {}) => {
      for (const r of store.values()) {
        if (matchesFilter(r, filter)) return { _id: toObjectId(r._id) }
      }
      return null
    }

    MemoryModel.countDocuments = async (filter = {}) => {
      let count = 0
      for (const r of store.values()) {
        if (matchesFilter(r, filter)) count++
      }
      return count
    }

    MemoryModel.create = async (input) => {
      if (Array.isArray(input)) {
        const out = []
        for (const item of input) {
          const doc = new MemoryModel(item)
          await doc.save()
          out.push(doc)
        }
        return out
      }
      const doc = new MemoryModel(input)
      await doc.save()
      return doc
    }

    MemoryModel.findOneAndUpdate = async (filter = {}, update = {}, opts = {}) => {
      let matches = Array.from(store.values()).filter((r) => matchesFilter(r, filter))
      if (opts.sort && matches.length > 1) matches = sortDocs(matches, opts.sort)
      const target = matches[0] || null

      if (!target) {
        if (!opts.upsert) return null
        const seed = {}
        for (const [k, v] of Object.entries(filter || {})) {
          if (!k.startsWith('$') && (typeof v !== 'object' || isObjectIdLike(v) || v instanceof Date)) {
            setByPath(seed, k, sanitizeInputValue(schema, k, v))
          }
        }
        seed._id = seed._id ? toObjectId(seed._id) : new mongoose.Types.ObjectId()
        if (opts.setDefaultsOnInsert !== false) applyDefaultsFromSchema(schema, seed)
        seed.createdAt = seed.createdAt || new Date()
        applyUpdate(seed, update, true, schema)
        store.set(idKey(seed._id), seed)
        notifyChange(modelName)
        return opts.lean ? cloneValue(seed) : wrapDoc(seed)
      }

      const before = cloneValue(target)
      applyUpdate(target, update, false, schema)
      store.set(idKey(target._id), target)
      notifyChange(modelName)
      const returned = opts.new ? target : before
      return opts.lean ? cloneValue(returned) : wrapDoc(returned)
    }

    MemoryModel.findByIdAndUpdate = (id, update = {}, opts = {}) =>
      MemoryModel.findOneAndUpdate({ _id: id }, update, opts)

    MemoryModel.findOneAndDelete = async (filter = {}) => {
      for (const [id, r] of store.entries()) {
        if (matchesFilter(r, filter)) {
          store.delete(id)
          notifyChange(modelName)
          return wrapDoc(r)
        }
      }
      return null
    }

    MemoryModel.updateOne = async (filter = {}, update = {}, opts = {}) => {
      const existed = await MemoryModel.exists(filter)
      if (!existed && !opts.upsert) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 }
      await MemoryModel.findOneAndUpdate(filter, update, { ...opts, new: true })
      return { acknowledged: true, matchedCount: existed ? 1 : 0, modifiedCount: 1, upsertedCount: existed ? 0 : 1 }
    }

    MemoryModel.updateMany = async (filter = {}, update = {}) => {
      let modified = 0
      for (const [id, r] of store.entries()) {
        if (matchesFilter(r, filter)) {
          applyUpdate(r, update, false, schema)
          store.set(id, r)
          modified++
        }
      }
      if (modified > 0) notifyChange(modelName)
      return { acknowledged: true, matchedCount: modified, modifiedCount: modified }
    }

    MemoryModel.deleteOne = async (filter = {}) => {
      for (const [id, r] of store.entries()) {
        if (matchesFilter(r, filter)) {
          store.delete(id)
          notifyChange(modelName)
          return { deletedCount: 1 }
        }
      }
      return { deletedCount: 0 }
    }

    MemoryModel.deleteMany = async (filter = {}) => {
      let deletedCount = 0
      for (const [id, r] of store.entries()) {
        if (matchesFilter(r, filter)) {
          store.delete(id)
          deletedCount++
        }
      }
      if (deletedCount > 0) notifyChange(modelName)
      return { deletedCount }
    }

    MemoryModel.collection = {
      indexes: async () => []
    }

    if (schema.statics) {
      for (const [staticName, fn] of Object.entries(schema.statics)) {
        MemoryModel[staticName] = fn.bind(MemoryModel)
      }
    }

    models[modelName] = MemoryModel
  }

  models.connection = {
    readyState: 1,
    isMemory: true,
    asPromise: async () => models.connection,
    collection: () => ({
      findOne: async () => null,
      updateOne: async () => ({ acknowledged: true })
    })
  }

  models._memory = {
    stores,
    onChange (fn) {
      changeListeners.add(fn)
      return () => changeListeners.delete(fn)
    },
    clearAll () {
      for (const store of stores.values()) store.clear()
      notifyChange('*')
    },
    exportSnapshot () {
      const out = {}
      for (const [name, store] of stores.entries()) {
        const rows = []
        for (const doc of store.values()) {
          rows.push(snapshotEncode(doc))
        }
        if (rows.length > 0) out[name] = rows
      }
      return out
    },
    loadSnapshot (snapshot) {
      for (const store of stores.values()) store.clear()
      if (!snapshot || typeof snapshot !== 'object') return
      for (const [name, rows] of Object.entries(snapshot)) {
        const store = stores.get(name)
        if (!store || !Array.isArray(rows)) continue
        for (const raw of rows) {
          const decoded = snapshotDecode(raw)
          if (!decoded || !decoded._id) continue
          decoded._id = toObjectId(decoded._id)
          store.set(idKey(decoded._id), decoded)
        }
      }
    }
  }

  return models
}

module.exports = { createMemoryModels, idKey, toObjectId }
