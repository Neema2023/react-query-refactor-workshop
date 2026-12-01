
export const productKeys = {
  all: ["products"],

  lists: () => [...productKeys.all, "list"],

  list: (filters) => [
    ...productKeys.lists(),
    filters,
  ],

  details: () => [...productKeys.all, "detail"],

  detail: (id) => [
    ...productKeys.details(),
    id,
  ],

  byIds: (ids) => [
    ...productKeys.all,
    "byIds",
    ids,
  ],

  categories: ["categories"],

  infinite: () => [
    ...productKeys.all,
    "infinite",
  ],
};
