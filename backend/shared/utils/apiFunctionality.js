/* Builds a mongoose query from URL query params with text search on name, filter by keyword, category etc and page/limit. */

class APIFunctionality {
  constructor(query, queryStr) {
    this.query = query;
    this.queryStr = queryStr;
  }

  search() {
    const keyword = this.queryStr.keyword;
    if (keyword && typeof keyword === "string" && keyword.trim()) {
      const safeKeyword = keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      this.query = this.query.find({
        name: { $regex: safeKeyword, $options: "i" },
      });
    }
    return this;
  }

  filter() {
    const queryCopy = { ...this.queryStr };

    const removeFields = ["keyword", "page", "limit"];
    removeFields.forEach((key) => delete queryCopy[key]);

    const safeFilter = {};
    for (const [key, value] of Object.entries(queryCopy)) {
      if (value === null || value === undefined || value === "") continue;
      if (typeof value === "object" || Array.isArray(value)) continue;
      safeFilter[key] = value;
    }

    this.query = this.query.find(safeFilter);
    return this;
  }

  pagination(resultPerPage) {
    const currentPage = Number(this.queryStr.page) || 1;
    const skip = resultPerPage * (currentPage - 1);
    this.query = this.query.limit(resultPerPage).skip(skip);
    return this;
  }
}
export default APIFunctionality
