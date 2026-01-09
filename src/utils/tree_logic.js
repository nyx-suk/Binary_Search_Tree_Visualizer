export function TreeNode(value, left = null, right = null, x = 0, y = 0) {
  return { value, left, right, x, y };
}

// Pure structural insert: doesn't compute positions or mutate nodes
export function insertBST(node, value) {
  if (!node) return TreeNode(value);

  if (value < node.value) {
    return TreeNode(node.value, insertBST(node.left, value), node.right, node.x, node.y);
  } else {
    return TreeNode(node.value, node.left, insertBST(node.right, value), node.x, node.y);
  }
}

// Compute x/y positions for every node immutably and return a new tree
export function layoutTree(root, startX = 40, startY = 20, gap = 60) {
  if (!root) return null;

  // Collect nodes with depth via inorder traversal
  const nodes = [];
  function inorderCollect(node, depth = 0) {
    if (!node) return;
    inorderCollect(node.left, depth + 1);
    nodes.push({ node, depth });
    inorderCollect(node.right, depth + 1);
  }
  inorderCollect(root, 0);

  // Assign positions
  const posMap = new Map();
  nodes.forEach((item, i) => {
    posMap.set(item.node, { x: startX + i * gap, y: startY + item.depth * 70 });
  });

  // Clone the tree producing new nodes that include positions
  function clone(node) {
    if (!node) return null;
    const p = posMap.get(node) || { x: 0, y: 0 };
    const left = clone(node.left);
    const right = clone(node.right);
    return new TreeNode(node.value, left, right, p.x, p.y);
  }

  return clone(root);
}

export function inorder(node, arr) {
  if (!node) return;
  inorder(node.left, arr);
  arr.push(node);
  inorder(node.right, arr);
}

export function preorder(node, arr) {
  if (!node) return;
  arr.push(node);
  preorder(node.left, arr);
  preorder(node.right, arr);
}

export function postorder(node, arr) {
  if (!node) return;
  postorder(node.left, arr);
  postorder(node.right, arr);
  arr.push(node);
}

// Return the path of nodes visited when inserting `value` into `root`.
// The array contains nodes from the root down to the parent where the new node will be attached.
export function insertionPath(root, value) {
  const path = [];
  let cur = root;
  while (cur) {
    path.push(cur);
    if (value < cur.value) {
      if (!cur.left) break;
      cur = cur.left;
    } else {
      if (!cur.right) break;
      cur = cur.right;
    }
  }
  return path;
}


