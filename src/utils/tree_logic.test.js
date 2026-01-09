import { describe, it, expect, beforeEach } from 'vitest';
import { insertBST, layoutTree, inorder, preorder, postorder } from './tree_logic';


describe('insertBST (persistent)', () => {
  it('builds a tree structurally without mutating previous versions', () => {
    const t1 = insertBST(null, 5);
    const t2 = insertBST(t1, 3);

    expect(t1).not.toBe(t2);
    expect(t1.left).toBe(null);
    expect(t2.left.value).toBe(3);
  });

  it('places values in the correct BST positions', () => {
    let root = null;
    [5, 3, 7, 2, 4, 6, 8].forEach((v) => (root = insertBST(root, v)));

    expect(root.value).toBe(5);
    expect(root.left.value).toBe(3);
    expect(root.right.value).toBe(7);
    expect(root.left.left.value).toBe(2);
    expect(root.left.right.value).toBe(4);
    expect(root.right.left.value).toBe(6);
    expect(root.right.right.value).toBe(8);
  });
});

describe('traversals', () => {
  let root;
  beforeEach(() => {
    root = null;
    [5, 3, 7, 2, 4, 6, 8].forEach((v) => (root = insertBST(root, v)));
  });

  it('inorder returns sorted values', () => {
    const arr = [];
    inorder(root, arr);
    expect(arr.map((n) => n.value)).toEqual([2, 3, 4, 5, 6, 7, 8]);
  });

  it('preorder returns root-first order', () => {
    const arr = [];
    preorder(root, arr);
    expect(arr.map((n) => n.value)).toEqual([5, 3, 2, 4, 7, 6, 8]);
  });

  it('postorder returns root-last order', () => {
    const arr = [];
    postorder(root, arr);
    expect(arr.map((n) => n.value)).toEqual([2, 4, 3, 6, 8, 7, 5]);
  });
});

describe('layoutTree', () => {
  it('assigns x and y positions deterministically', () => {
    let root = null;
    [5, 3, 7, 2, 4].forEach((v) => (root = insertBST(root, v)));
    const laid = layoutTree(root, 40, 20, 60);

    const inArr = [];
    inorder(laid, inArr);
    const xs = inArr.map((n) => n.x);
    // xs should be strictly increasing for inorder
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);

    // all nodes should have y set
    inArr.forEach((n) => expect(typeof n.y).toBe('number'));
  });
});