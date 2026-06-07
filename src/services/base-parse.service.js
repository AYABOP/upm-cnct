const { Parse, initializeParseClient } = require("../config/parse-client");

initializeParseClient();

class BaseParseService {
  constructor(className, defaultIncludes = []) {
    this.className = className;
    this.defaultIncludes = defaultIncludes;
  }

  createObject() {
    return new Parse.Object(this.className);
  }

  buildQuery({ filters = {}, order = "-createdAt", limit = 25, skip = 0, includes = [] } = {}) {
    const query = new Parse.Query(this.className);

    for (const includeField of [...this.defaultIncludes, ...includes]) {
      query.include(includeField);
    }

    for (const [key, value] of Object.entries(filters)) {
      if (value === undefined || value === null || value === "") {
        continue;
      }

      if (typeof value === "object" && value.pointerClass && value.objectId) {
        const pointer = Parse.Object.extend(value.pointerClass).createWithoutData(value.objectId);
        query.equalTo(key, pointer);
        continue;
      }

      query.equalTo(key, value);
    }

    query.limit(Number(limit));
    query.skip(Number(skip));

    if (typeof order === "string" && order.startsWith("-")) {
      query.descending(order.slice(1));
    } else if (order) {
      query.ascending(order);
    }

    return query;
  }

  async list(options = {}) {
    return this.buildQuery(options).find({ useMasterKey: true });
  }

  async count(filters = {}) {
    return this.buildQuery({ filters, limit: 0 }).count({ useMasterKey: true });
  }

  async getById(objectId, includes = []) {
    const query = new Parse.Query(this.className);

    for (const includeField of [...this.defaultIncludes, ...includes]) {
      query.include(includeField);
    }

    return query.get(objectId, { useMasterKey: true });
  }

  async create(payload) {
    const object = this.createObject();

    for (const [key, value] of Object.entries(payload)) {
      if (value !== undefined) {
        object.set(key, value);
      }
    }

    return object.save(null, { useMasterKey: true });
  }

  async update(objectId, payload) {
    const object = await this.getById(objectId);

    for (const [key, value] of Object.entries(payload)) {
      if (value !== undefined) {
        object.set(key, value);
      }
    }

    return object.save(null, { useMasterKey: true });
  }

  async remove(objectId) {
    const object = await this.getById(objectId);
    await object.destroy({ useMasterKey: true });
    return true;
  }

  async findOne(filters = {}) {
    const query = this.buildQuery({ filters, limit: 1 });
    const results = await query.find({ useMasterKey: true });
    return results[0] || null;
  }
}

module.exports = {
  BaseParseService,
};
