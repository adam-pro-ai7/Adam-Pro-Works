// ng-hierarchy-view.service.ts
import { Injectable } from '@angular/core';
// types.ts

/** Generic config to adapt any hierarchy structure */
export interface HConfig {
  idKey?: string;            // e.g. 'id' or 'nodeId'
  labelKey?: string;         // e.g. 'name' or 'title'
  childrenKey?: string;      // e.g. 'children' or 'subNodes'
  parentKey?: string;  // optional reverse lookup
  data?:any;      // data which hold by a node
  extraKeys?: string[];      // optional additional props to preserve
}

/** Generic hierarchy node interface */
export interface HNode {
  [key: string]: any;
  children?: HNode[];
}

/** Traversal callback signature */
export type HTraverseCallback = (node: HNode, level: number, parent?: HNode) => void;

@Injectable({
  providedIn: 'root'
})
export class NgHierarchyViewService {

  constructor() {}

  /** 🔍 Search nodes by label or id */
  searchNodes(
    tree: HNode[],
    searchTerm: string,
    config: HConfig,
    searchBy: 'id' | 'label' = 'label'
  ): HNode[] {
    const results: HNode[] = [];
    const { childrenKey = 'children', idKey = 'id', labelKey = 'label' } = config;

    const traverse = (nodes: HNode[]): void => {
      for (const node of nodes) {
        const value =
          searchBy === 'id'
            ? String(node[idKey])
            : (node[labelKey] || '').toString().toLowerCase();

        if (value.includes(searchTerm.toLowerCase())) {
          results.push(node);
        }

        if (Array.isArray(node[childrenKey])) {
          traverse(node[childrenKey]);
        }
      }
    };

    traverse(tree);
    return results;
  }

  /** 🧭 Find a node by its ID */
  findById(tree: HNode[], id: any, config: HConfig): HNode | null {
    const { childrenKey = 'children', idKey = 'id' } = config;

    const traverse = (nodes: HNode[]): HNode | null => {
      for (const node of nodes) {
        if (node[idKey] === id) return node;
        const found = traverse(node[childrenKey] || []);
        if (found) return found;
      }
      return null;
    };

    return traverse(tree);
  }

  /** 🌲 Traverse the tree recursively and apply a callback */
  traverse(
    tree: HNode[],
    callback: HTraverseCallback,
    config: HConfig,
    level = 0,
    parent?: HNode
  ): void {
    const { childrenKey = 'children' } = config;

    for (const node of tree) {
      callback(node, level, parent);
      if (node[childrenKey]?.length) {
        this.traverse(node[childrenKey], callback, config, level + 1, node);
      }
    }
  }

  /** 📍 Get full path from root to specific node by ID */
  getPathById(tree: HNode[], id: any, config: HConfig): HNode[] {
    const path: HNode[] = [];
    const { childrenKey = 'children', idKey = 'id' } = config;

    const findPath = (nodes: HNode[]): boolean => {
      for (const node of nodes) {
        path.push(node);
        if (node[idKey] === id) return true;
        if (node[childrenKey] && findPath(node[childrenKey])) return true;
        path.pop();
      }
      return false;
    };

    findPath(tree);
    return path;
  }

  /**  Flatten the tree into a single array (depth-first) */
  flatten(tree: HNode[], config: HConfig): HNode[] {
    const flat: HNode[] = [];
    this.traverse(tree, (node) => flat.push(node), config);
    return flat;
  }

  /** Get parent of a node by ID (if parentKey not maintained) */
  findParent(tree: HNode[], childId: any, config: HConfig): HNode | null {
    const { childrenKey = 'children', idKey = 'id' } = config;
    let parentNode: HNode | null = null;

    const traverse = (nodes: HNode[]): void => {
      for (const node of nodes) {
        const children = node[childrenKey] || [];
        if (children.some((child: HNode) => child[idKey] === childId)) {
          parentNode = node;
          return;
        }
        traverse(children);
      }
    };

    traverse(tree);
    return parentNode;
  }
}
