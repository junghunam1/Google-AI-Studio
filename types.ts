
export interface UpdateItem {
  id: string;
  title: string;
  author: string;
  time: string;
  bgColor: string;
}

export interface ActivityItem {
  id: string;
  type: 'viewed' | 'edited' | 'uploaded';
  title: string;
  time: string;
}

export interface Article {
  id: string;
  title: string;
  content: string;
}
