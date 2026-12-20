
window.SnakeAI = (() => {

  const directions = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 }
  ];

  function key(x, y) {
    return x + "," + y;
  }

  function isBlocked(x, y, blocked, walls, cols, rows) {
    return (
      x < 0 || x >= cols ||
      y < 0 || y >= rows ||
      walls.has(key(x, y)) ||
      blocked.has(key(x, y))
    );
  }

  function findPath(snake, food, walls, cols, rows) {
    const head = snake[0];

    const queue = [{
      x: head.x,
      y: head.y,
      first: null
    }];

    const visited = new Set([key(head.x, head.y)]);

    while (queue.length > 0) {
      const current = queue.shift();

      if (current.x === food.x && current.y === food.y) {
        return current.first;
      }

      for (const d of directions) {
        const x = current.x + d.x;
        const y = current.y + d.y;
        const k = key(x, y);

        if (visited.has(k)) continue;
        if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
        if (walls.has(k)) continue;

        const isFood = x === food.x && y === food.y;

        const blocked = new Set(
          snake.slice(0, isFood ? snake.length : -1)
            .map(p => key(p.x, p.y))
        );

        if (blocked.has(k)) continue;

        visited.add(k);

        queue.push({
          x,
          y,
          first: current.first || d
        });
      }
    }

    return null;
  }

  function nextMove(snake, food, walls, cols, rows) {
    if (!snake || !snake.length || !food) return null;

    const head = snake[0];

    const path = findPath(
      snake, food, walls, cols, rows
    );

    if (path) return path;

    // Fallback: choose a safe direction.
    for (const d of directions) {
      const x = head.x + d.x;
      const y = head.y + d.y;

      if (isBlocked(x, y,
        new Set(snake.slice(0, -1).map(p => key(p.x, p.y))),
        walls, cols, rows
      )) continue;

      return d;
    }

    return null;
  }

  return { nextMove };

})();
