/**
 * Tipos relacionados con jugadores
 */

export type Player = {
    id: string;
    name: string;
    connected?: boolean;
};

export type Role = "spy" | "resistance";

