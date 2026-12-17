function health() {
  return {
    status: 'ok',
    service: 'devsecops-pipeline-demo'
  };
}

function add(left, right) {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError('Both operands must be finite numbers');
  }

  return left + right;
}

module.exports = { add, health };
