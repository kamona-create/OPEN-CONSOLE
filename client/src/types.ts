export type Player = {
    id: string;
    name: string;
    isReady: boolean;
    isHost?: boolean;
};

export type Room = {
    code: string;
    gameName: string;
    players: Player[];
};

export type Game = {
    id: string;
    name: string;
    description: string;
    players: string;
    tag: string;
};