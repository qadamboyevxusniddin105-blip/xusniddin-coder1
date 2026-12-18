/**
 * Browser translators (Google Translate, Edge, some extensions) replace text
 * nodes with <font> wrappers. React still holds references to the original
 * nodes, so its next removeChild/insertBefore throws and the whole app
 * unmounts (blank screen). These guards make those calls no-ops instead of
 * crashing when the node has already been moved by a third party.
 */
export function installDomGuard() {
  if (typeof Node !== 'function' || !Node.prototype) return;

  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(
    this: Node,
    newNode: T,
    referenceNode: Node | null,
  ): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      return originalInsertBefore.call(this, newNode, null) as T;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}
