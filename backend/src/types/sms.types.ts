export interface User {
  id: number;
  username: string;
  email: string;
  level: number;
  experience: number;
  coins: number;
  created_at: Date;
  updated_at: Date;
}

export interface GameRoom {
  id: number;
  room_code: string;
  creator_id: number;
  max_players: number;
  current_players: number;
  status: "waiting" | "in_progress" | "finished";
  created_at: Date;
}

export interface GameSession {
  id: number;
  room_id: number;
  player_id: number;
  score: number;
  position?: number;
  joined_at: Date;
  left_at?: Date;
}

export interface PlayerInventory {
  id: number;
  user_id: number;
  item_type: string;
  item_id: string;
  quantity: number;
  acquired_at: Date;
}
