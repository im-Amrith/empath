// ─── Knowledge-Map mock graph data ──────────────────────
// Each node represents a CS concept; links encode prerequisites.

export type NodeStatus = "mastered" | "struggling" | "in-progress";

export interface KNode {
  id: string;
  label: string;
  status: NodeStatus;
  group: string;          // topic cluster
  description: string;    // one-liner
  /** Remedial micro-roadmap steps (only for struggling nodes) */
  roadmap?: string[];
}

export interface KLink {
  source: string;
  target: string;
}

export interface KGraphData {
  nodes: KNode[];
  links: KLink[];
}

// ─── Nodes ──────────────────────────────────────────────
export const NODES: KNode[] = [
  // ── Foundations ──
  {
    id: "cs-fundamentals",
    label: "CS Fundamentals",
    status: "mastered",
    group: "Foundations",
    description: "Core computational thinking & problem-solving.",
  },
  {
    id: "discrete-math",
    label: "Discrete Math",
    status: "mastered",
    group: "Foundations",
    description: "Logic, sets, combinatorics, and graph theory.",
  },
  {
    id: "complexity",
    label: "Complexity Theory",
    status: "in-progress",
    group: "Foundations",
    description: "Big-O, Big-Θ, space/time trade-offs.",
  },

  // ── Data Structures ──
  {
    id: "data-structures",
    label: "Data Structures",
    status: "mastered",
    group: "Data Structures",
    description: "Organising & storing data for efficient access.",
  },
  {
    id: "arrays",
    label: "Arrays",
    status: "mastered",
    group: "Data Structures",
    description: "Contiguous memory, random access, cache-friendly.",
  },
  {
    id: "linked-lists",
    label: "Linked Lists",
    status: "mastered",
    group: "Data Structures",
    description: "Dynamic node-based sequential storage.",
  },
  {
    id: "stacks-queues",
    label: "Stacks & Queues",
    status: "mastered",
    group: "Data Structures",
    description: "LIFO / FIFO abstract data types.",
  },
  {
    id: "hash-tables",
    label: "Hash Tables",
    status: "mastered",
    group: "Data Structures",
    description: "Key-value mapping with O(1) average lookup.",
  },
  {
    id: "trees",
    label: "Trees",
    status: "mastered",
    group: "Data Structures",
    description: "Hierarchical structures — BST, AVL, Heaps.",
  },
  {
    id: "graphs",
    label: "Graphs",
    status: "in-progress",
    group: "Data Structures",
    description: "Vertices and edges — adjacency list / matrix.",
  },

  // ── Algorithms ──
  {
    id: "algorithms",
    label: "Algorithms",
    status: "mastered",
    group: "Algorithms",
    description: "Systematic problem-solving procedures.",
  },
  {
    id: "sorting",
    label: "Sorting",
    status: "mastered",
    group: "Algorithms",
    description: "Merge Sort, Quick Sort, Heap Sort, etc.",
  },
  {
    id: "searching",
    label: "Searching",
    status: "mastered",
    group: "Algorithms",
    description: "Binary search, BFS, DFS traversals.",
  },
  {
    id: "dynamic-programming",
    label: "Dynamic Programming",
    status: "struggling",
    group: "Algorithms",
    description: "Overlapping sub-problems & optimal substructure.",
    roadmap: [
      "Revise Fibonacci memoisation vs tabulation",
      "Solve 5 classic DP problems (Knapsack, LCS, Coin Change)",
      "Practice identifying DP patterns in novel problems",
      "Complete timed DP mini-quiz",
    ],
  },
  {
    id: "greedy",
    label: "Greedy Algorithms",
    status: "in-progress",
    group: "Algorithms",
    description: "Locally optimal choices leading to global solutions.",
  },
  {
    id: "divide-conquer",
    label: "Divide & Conquer",
    status: "mastered",
    group: "Algorithms",
    description: "Recursive decomposition strategies.",
  },

  // ── Systems ──
  {
    id: "os",
    label: "Operating Systems",
    status: "in-progress",
    group: "Systems",
    description: "Process management, scheduling, memory.",
  },
  {
    id: "memory-mgmt",
    label: "Memory Management",
    status: "struggling",
    group: "Systems",
    description: "Heap, stack, paging, virtual memory.",
    roadmap: [
      "Review stack vs heap allocation diagrams",
      "Trace 3 C programs for memory leaks with Valgrind",
      "Study virtual memory page table walkthrough",
      "Quiz: identify allocation bugs in code snippets",
    ],
  },
  {
    id: "pointers",
    label: "Pointers",
    status: "struggling",
    group: "Systems",
    description: "Direct memory addressing & pointer arithmetic.",
    roadmap: [
      "Re-watch pointer fundamentals video (15 min)",
      "Complete 'Pointer Pong' interactive exercise",
      "Debug 3 segfault code snippets",
      "Build a linked list from scratch using raw pointers",
    ],
  },
  {
    id: "concurrency",
    label: "Concurrency",
    status: "in-progress",
    group: "Systems",
    description: "Threads, locks, race conditions, deadlocks.",
  },

  // ── Networking ──
  {
    id: "networking",
    label: "Networking",
    status: "mastered",
    group: "Networking",
    description: "OSI model, TCP/IP, HTTP, sockets.",
  },
  {
    id: "protocols",
    label: "Protocols",
    status: "mastered",
    group: "Networking",
    description: "HTTP/2, WebSockets, gRPC, DNS.",
  },
];

// ─── Links (prerequisite edges) ─────────────────────────
export const LINKS: KLink[] = [
  // Foundations
  { source: "cs-fundamentals", target: "discrete-math" },
  { source: "cs-fundamentals", target: "data-structures" },
  { source: "cs-fundamentals", target: "algorithms" },
  { source: "discrete-math", target: "complexity" },
  { source: "complexity", target: "dynamic-programming" },

  // Data Structures
  { source: "data-structures", target: "arrays" },
  { source: "data-structures", target: "linked-lists" },
  { source: "data-structures", target: "stacks-queues" },
  { source: "data-structures", target: "hash-tables" },
  { source: "data-structures", target: "trees" },
  { source: "data-structures", target: "graphs" },
  { source: "arrays", target: "hash-tables" },
  { source: "linked-lists", target: "trees" },
  { source: "trees", target: "graphs" },

  // Algorithms
  { source: "algorithms", target: "sorting" },
  { source: "algorithms", target: "searching" },
  { source: "algorithms", target: "dynamic-programming" },
  { source: "algorithms", target: "greedy" },
  { source: "algorithms", target: "divide-conquer" },
  { source: "sorting", target: "divide-conquer" },
  { source: "searching", target: "graphs" },

  // Systems
  { source: "cs-fundamentals", target: "os" },
  { source: "os", target: "memory-mgmt" },
  { source: "os", target: "concurrency" },
  { source: "memory-mgmt", target: "pointers" },
  { source: "arrays", target: "pointers" },

  // Networking
  { source: "cs-fundamentals", target: "networking" },
  { source: "networking", target: "protocols" },
  { source: "os", target: "networking" },
];

// ─── Derived stats ──────────────────────────────────────
export function getStats(nodes: KNode[]) {
  const mastered = nodes.filter((n) => n.status === "mastered").length;
  const struggling = nodes.filter((n) => n.status === "struggling").length;
  const inProgress = nodes.filter((n) => n.status === "in-progress").length;
  return { mastered, struggling, inProgress, total: nodes.length };
}
