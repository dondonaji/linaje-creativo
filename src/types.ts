export type Node = {
  id: string;
  name: string;
  description?: string;
  connection?: string;
  tags?: string[];
  level: number;
  parentId?: string;
};

export type Suggestion = {
  id: string;
  name: string;
  connection: string;
  tags: string[];
  parentId: string;
};

export type CurrentFigureInfo = {
  id: string;
  name: string;
  description: string;
  suggestions: Suggestion[];
};

export type TreeSynthesis = {
  creativeDna: string;
  metaConnections: {
    theme: string;
    description: string;
    figures: string[];
  }[];
  advice: string;
};
