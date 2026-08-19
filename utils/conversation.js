function makeConversationId(a, b) {
  return [String(a), String(b)].sort().join("__");
}

module.exports = { makeConversationId };
