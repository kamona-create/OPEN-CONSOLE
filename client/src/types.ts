export type Player = {
    id: string;
    name: string;
    isReady: boolean;
};

export type Room = {
    code: string;
    gameName: string;
    players: Player[];
};