// src/sockets/handlers/connection.handlers.ts

import { Server, Socket } from 'socket.io';
import { roomService } from '../../services/room.service';
import {
    CREATOR_EVENTS,
    PLAYER_EVENTS,
    ROOM_EVENTS,
    RECONNECTION_TIMEOUT_MS,
    LOBBY_RECONNECTION_TIMEOUT_MS
} from '../../core/constants';

/**
 * Maneja eventos de conexión y desconexión de sockets
 */
export function registerConnectionHandlers(io: Server, socket: Socket): void {

    socket.on('disconnect', (reason) => {
        console.log(`Socket desconectado: ${socket.id}, razón: ${reason}`);

        // Si el socket ya fue reemplazado por una reconexión, no hay nada que hacer
        const sessionData = roomService.getSessionIdFromSocket(socket.id);
        if (!sessionData) return;

        const { sessionId, roomCode } = sessionData;
        const room = roomService.getRoom(roomCode);
        if (!room) return;

        console.log(`Jugador ${sessionId} (socket: ${socket.id}) desconectándose de la sala ${roomCode}`);

        // Tiempo de gracia según la fase: corto en lobby, largo en partida
        const graceMs = room.state.phase === 'lobby'
            ? LOBBY_RECONNECTION_TIMEOUT_MS
            : RECONNECTION_TIMEOUT_MS;

        roomService.markPlayerDisconnected(roomCode, socket.id, graceMs, () => {
            // No se reconectó a tiempo: eliminación permanente
            const wasCreator = roomService.isCreator(roomCode, sessionId);
            const updatedRoom = roomService.removePlayer(roomCode, sessionId);

            if (!updatedRoom) {
                console.log(`Sala ${roomCode} eliminada (quedó vacía)`);
                return;
            }

            if (wasCreator) {
                roomService.transferCreator(roomCode);
                io.to(roomCode).emit(CREATOR_EVENTS.CHANGED, {
                    message: 'El creador se desconectó permanentemente. Se ha transferido el rol.'
                });
            }

            io.to(roomCode).emit(PLAYER_EVENTS.REMOVED, {
                playerId: sessionId,
                message: 'Un jugador ha sido eliminado por inactividad'
            });

            io.to(roomCode).emit(ROOM_EVENTS.UPDATE, roomService.getPublicState(roomCode));
            console.log(`⚠️ Jugador eliminado permanentemente. Sala ${roomCode} actualizada.`);
        });

        io.to(roomCode).emit(ROOM_EVENTS.UPDATE, roomService.getPublicState(roomCode));
        io.to(roomCode).emit(PLAYER_EVENTS.DISCONNECTED, {
            playerId: sessionId,
            message: 'Un jugador se ha desconectado temporalmente',
            isTemporary: true
        });
    });
}
