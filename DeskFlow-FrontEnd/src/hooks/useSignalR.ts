import { useEffect, useRef, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { useStore } from '../store/useStore';
import type { DeskUpdateEvent, BookingCreatedEvent } from '../types';

// Updated HUB URL to match backend HTTP port 5125
const HUB_URL = import.meta.env.VITE_SIGNALR_URL || 'http://localhost:5125/hubs/office';

export function useSignalR() {
    const connectionRef = useRef<signalR.HubConnection | null>(null);
    const { updateDeskStatus, setIsConnected } = useStore();

    const startConnection = useCallback(async () => {
        if (connectionRef.current?.state === signalR.HubConnectionState.Connected) {
            return;
        }

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(HUB_URL, {
                // Skip negotiation to avoid CORS preflight issues sometimes with self-signed certs
                skipNegotiation: true,
                transport: signalR.HttpTransportType.WebSockets
            })
            .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
            .configureLogging(signalR.LogLevel.Information)
            .build();

        // Handle desk status updates
        connection.on('DeskUpdate', (data: DeskUpdateEvent) => {
            console.log('Received DeskUpdate:', data);
            updateDeskStatus(data.deskId, data.status);
        });

        // Handle new booking notifications
        connection.on('BookingCreated', (data: BookingCreatedEvent) => {
            console.log('Received BookingCreated:', data);
            // Update desk status to booked
            updateDeskStatus(data.deskId, 'Booked');
        });

        // Connection lifecycle events
        connection.onreconnecting(() => {
            console.log('SignalR reconnecting...');
            setIsConnected(false);
        });

        connection.onreconnected(() => {
            console.log('SignalR reconnected');
            setIsConnected(true);
        });

        connection.onclose(() => {
            console.log('SignalR connection closed');
            setIsConnected(false);
        });

        try {
            await connection.start();
            console.log('SignalR connected successfully');
            connectionRef.current = connection;
            setIsConnected(true);
        } catch (error) {
            console.error('SignalR connection failed:', error);
            setIsConnected(false);
        }
    }, [updateDeskStatus, setIsConnected]);

    const stopConnection = useCallback(async () => {
        if (connectionRef.current) {
            await connectionRef.current.stop();
            connectionRef.current = null;
            setIsConnected(false);
        }
    }, [setIsConnected]);

    const joinMapGroup = useCallback(async (mapId: string) => {
        if (connectionRef.current?.state === signalR.HubConnectionState.Connected) {
            await connectionRef.current.invoke('JoinMapGroup', mapId);
        }
    }, []);

    const leaveMapGroup = useCallback(async (mapId: string) => {
        if (connectionRef.current?.state === signalR.HubConnectionState.Connected) {
            await connectionRef.current.invoke('LeaveMapGroup', mapId);
        }
    }, []);

    useEffect(() => {
        startConnection();

        return () => {
            stopConnection();
        };
    }, [startConnection, stopConnection]);

    return {
        connection: connectionRef.current,
        startConnection,
        stopConnection,
        joinMapGroup,
        leaveMapGroup,
    };
}
