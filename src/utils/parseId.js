const parseId = (value, invalidMessage = "Invalid id") => {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    return { ok: false, status: 400, body: { message: invalidMessage } };
  }

  return { ok: true, id };
};

module.exports = parseId;
