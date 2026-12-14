const mongoose = require('mongoose')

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
    if (cur[p] == null || typeof cur[p] !== 'object') cur[p] = {}
    cur = cur[p]
  }
  cur[parts[parts.length - 1]] = value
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
  if (v instanceof mongoose.Types.ObjectId) return String(v)
  if (v && typeof v === 'object' && v._id && !(v instanceof Date)) return String(v._id)
  return v
}

const valuesEqual = (a, b) => {
  const na = normalizeVal(a)
  const nb = normalizeVal(b)
  if (na instanceof Date && nb instanceof Date) return na.getTime() === nb.getTime()
  return na === nb
}

const matchesCondition = (actual, cond) => {
  if (cond && typeof cond === 'object' && !(cond instanceof Date) && !(cond instanceof RegExp) && !(cond instanceof mongoose.Types.ObjectId)) {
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
          if (!(actual > expected)) return false
        } else if (op === '$gte') {
          if (!(actual >= expected)) return false
        } else if (op === '$lt') {
          if (!(actual < expected)) return false
        } else if (op === '$lte') {
          if (!(actual <= expected)) return false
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
        : structuredClone(schemaType.defaultValue)
      if (def !== undefined) setByPath(target, pathKey, def)
    }
  }
  return target
}

const applyUpdate = (doc, update, isInsert = false) => {
  if (Array.isArray(update)) {
    for (const stage of update) {
      if (stage && stage.$set) {
        for (const [k, v] of Object.entries(stage.$set)) {
          if (v && typeof v === 'object' && v.$ifNull) {
            const [fieldRef, fallback] = v.$ifNull
            const fieldName = typeof fieldRef === 'string' && fieldRef.startsWith('$') ? fieldRef.slice(1) : fieldRef
            const current = getByPath(doc, fieldName)
            setByPath(doc, k, current != null ? current : fallback)
          } else {
            setByPath(doc, k, v)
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
      setByPath(doc, k, v)
    }
    doc.updatedAt = new Date()
    return
  }

  if (update.$set) {
    for (const [k, v] of Object.entries(update.$set)) {
      setByPath(doc, k, v)
    }
  }
  if (isInsert && update.$setOnInsert) {
    for (const [k, v] of Object.entries(update.$setOnInsert)) {
      setByPath(doc, k, v)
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
        arr.push(...v.$each)
      } else {
        arr.push(v)
      }
      setByPath(doc, k, arr)
    }
  }
  if (update.$addToSet) {
    for (const [k, v] of Object.entries(update.$addToSet)) {
      const arr = Array.isArray(getByPath(doc, k)) ? [...getByPath(doc, k)] : []
      const items = v && typeof v === 'object' && Array.isArray(v.$each) ? v.$each : [v]
      for (const item of items) {
        if (!arr.some((x) => valuesEqual(x, item))) arr.push(item)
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
  if (!selectStr || !doc) return doc
  const fields = String(selectStr).trim().split(/\s+/).filter(Boolean)
  if (!fields.length) return doc
  const excludeMode = fields.every((f) => f.startsWith('-'))
  if (excludeMode) {
    const out = { ...doc }
    for (const f of fields) deleteByPath(out, f.slice(1))
    return out
  }
  const out = { _id: doc._id }
  for (const f of fields) {
    const clean = f.replace(/^[+-]/, '')
    const val = getByPath(doc, clean)
    if (val !== undefined) setByPath(out, clean, val)
  }
  return out
}

const sortDocs = (docs, sortSpec) => {
  if (!sortSpec) return docs
  const entries = typeof sortSpec === 'string'
    ? sortSpec.trim().split(/\s+/).map((f) => [f.replace(/^-/, ''), f.startsWith('-') ? -1 : 1])
    : Object.entries(sortSpec)

  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = getByPath(a, field)
      const bv = getByPath(b, field)
      if (av === bv) continue
      if (av == null) return dir === 1 || dir === 'asc' ? -1 : 1
      if (bv == null) return dir === 1 || dir === 'asc' ? 1 : -1
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      if (cmp !== 0) return (dir === -1 || dir === 'desc') ? -cmp : cmp
    }
    return 0
  })
}

function createMemoryModels (collections) {
  const stores = new Map()
  const models = {}

  for (const [modelName, schema] of Object.entries(collections)) {
    const store = new Map()
    stores.set(modelName, store)

    const wrapDoc = (raw) => {
      if (!raw) return null
      const clone = structuredClone(raw)
      if (!clone._id) clone._id = new mongoose.Types.ObjectId()
      let baseline = JSON.stringify(clone)

      Object.defineProperty(clone, 'id', {
        enumerable: false,
        configurable: true,
        get () { return this._id != null ? String(this._id) : undefined }
      })

      Object.defineProperty(clone, 'isModified', {
        enumerable: false,
        configurable: true,
        value () {
          return JSON.stringify(this) !== baseline
        }
      })

      Object.defineProperty(clone, 'toObject', {
        enumerable: false,
        configurable: true,
        value () {
          return structuredClone(this)
        }
      })

      Object.defineProperty(clone, 'toJSON', {
        enumerable: false,
        configurable: true,
        value () {
          return structuredClone(this)
        }
      })

      Object.defineProperty(clone, 'save', {
        enumerable: false,
        configurable: true,
        value: async function () {
          const now = new Date()
          if (!this.createdAt) this.createdAt = now
          this.updatedAt = now
          const plain = {}
          for (const [k, v] of Object.entries(this)) {
            if (typeof v !== 'function') {
              if (k === 'stickerSet' || k === 'inlineStickerSet' || k === 'owner') {
                plain[k] = v && typeof v === 'object' && v._id && !(v instanceof mongoose.Types.ObjectId)
                  ? v._id
                  : v
              } else {
                plain[k] = structuredClone(v)
              }
            }
          }
          if (!plain._id) plain._id = new mongoose.Types.ObjectId()
          this._id = plain._id
          store.set(String(plain._id), plain)
          baseline = JSON.stringify(this)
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
      const initial = structuredClone(data || {})
      if (!initial._id) initial._id = new mongoose.Types.ObjectId()
      applyDefaultsFromSchema(schema, initial)
      return wrapDoc(initial)
    }

    const resolvePopulate = (doc, popSpec) => {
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
        const target = refStore.get(String(refId._id || refId))
        if (target) {
          const projected = selectStr ? projectDoc(target, selectStr) : target
          setByPath(doc, pathName, models[refModelName].hydrate(projected))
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

      const execute = async () => {
        let rows = Array.from(store.values())
        if (mode === 'byId') {
          const targetId = String(filterOrId?._id || filterOrId || '')
          const found = store.get(targetId) || null
          if (!found) return null
          let doc = state.selectStr ? projectDoc(found, state.selectStr) : structuredClone(found)
          for (const pop of state.populates) doc = resolvePopulate(doc, pop)
          return state.isLean ? doc : wrapDoc(doc)
        }

        rows = rows.filter((r) => matchesFilter(r, filterOrId || {}))
        if (state.sortSpec) rows = sortDocs(rows, state.sortSpec)
        if (state.skipNum) rows = rows.slice(state.skipNum)
        if (state.limitNum != null) rows = rows.slice(0, state.limitNum)

        if (mode === 'one') {
          const found = rows[0] || null
          if (!found) return null
          let doc = state.selectStr ? projectDoc(found, state.selectStr) : structuredClone(found)
          for (const pop of state.populates) doc = resolvePopulate(doc, pop)
          return state.isLean ? doc : wrapDoc(doc)
        }

        return rows.map((r) => {
          let doc = state.selectStr ? projectDoc(r, state.selectStr) : structuredClone(r)
          for (const pop of state.populates) doc = resolvePopulate(doc, pop)
          return state.isLean ? doc : wrapDoc(doc)
        })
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

    MemoryModel.hydrate = (raw) => wrapDoc(raw)
    MemoryModel.find = (filter = {}) => makeQuery('many', filter)
    MemoryModel.findOne = (filter = {}) => makeQuery('one', filter)
    MemoryModel.findById = (id) => makeQuery('byId', id)

    MemoryModel.exists = async (filter = {}) => {
      for (const r of store.values()) {
        if (matchesFilter(r, filter)) return { _id: r._id }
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
          if (!k.startsWith('$') && (typeof v !== 'object' || v instanceof mongoose.Types.ObjectId || v instanceof Date)) {
            setByPath(seed, k, v)
          }
        }
        seed._id = seed._id || new mongoose.Types.ObjectId()
        if (opts.setDefaultsOnInsert !== false) applyDefaultsFromSchema(schema, seed)
        seed.createdAt = new Date()
        applyUpdate(seed, update, true)
        store.set(String(seed._id), seed)
        return opts.lean ? structuredClone(seed) : wrapDoc(seed)
      }

      const before = structuredClone(target)
      applyUpdate(target, update, false)
      store.set(String(target._id), target)
      const returned = opts.new ? target : before
      return opts.lean ? structuredClone(returned) : wrapDoc(returned)
    }

    MemoryModel.findByIdAndUpdate = (id, update = {}, opts = {}) =>
      MemoryModel.findOneAndUpdate({ _id: id }, update, opts)

    MemoryModel.findOneAndDelete = async (filter = {}) => {
      for (const [id, r] of store.entries()) {
        if (matchesFilter(r, filter)) {
          store.delete(id)
          return wrapDoc(r)
        }
      }
      return null
    }

    MemoryModel.updateOne = async (filter = {}, update = {}, opts = {}) => {
      const existed = await MemoryModel.exists(filter)
      if (!existed && !opts.upsert) return { matchedCount: 0, modifiedCount: 0 }
      await MemoryModel.findOneAndUpdate(filter, update, { ...opts, new: true })
      return { matchedCount: existed ? 1 : 0, modifiedCount: 1, upsertedCount: existed ? 0 : 1 }
    }

    MemoryModel.updateMany = async (filter = {}, update = {}) => {
      let modified = 0
      for (const [id, r] of store.entries()) {
        if (matchesFilter(r, filter)) {
          applyUpdate(r, update, false)
          store.set(id, r)
          modified++
        }
      }
      return { matchedCount: modified, modifiedCount: modified }
    }

    MemoryModel.deleteOne = async (filter = {}) => {
      for (const [id, r] of store.entries()) {
        if (matchesFilter(r, filter)) {
          store.delete(id)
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

  return models
}

module.exports = { createMemoryModels }
