import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Text, PanResponder } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useDispatch, useSelector } from 'react-redux';
import { addRemotePath, setPaths } from '../redux/boardSlice';
import io from 'socket.io-client';

const WhiteboardCanvas = ({ roomId }) => {
  const dispatch = useDispatch();
  const paths = useSelector((state) => state.board.paths);
  const [currentPath, setCurrentPath] = useState([]);
  
  // Refs ensure the logic always uses the LATEST values without re-renders
  const pathRef = useRef([]); 
  const socketRef = useRef(null);
  const roomIdRef = useRef(roomId);

  // Sync the ref with the roomId prop whenever it changes
  useEffect(() => {
    roomIdRef.current = roomId;
  }, [roomId]);

  useEffect(() => {
    // 1. Reset local board state to prevent ghost drawings from previous rooms
    dispatch(setPaths([]));

    // 2. Establish Socket Connection 
    // Use 10.0.2.2 for Android emulators to reach the host server
    const socket = io('http://10.0.2.2:3000', {
      transports: ['websocket'], 
      forceNew: true, // Ensures a fresh connection for each room
    }); 
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log(' Connected to Server:', socket.id);
      socket.emit('join-room', roomId);
    });

    // 3. LISTEN: Remote drawing synchronization
    socket.on('draw-stroke', (remoteStroke) => {
      console.log(' Collaborative stroke received');
      dispatch(addRemotePath(remoteStroke));
    });

    // 4. RESTORE: Load history if any exists in Atlas
    socket.on('load-board', (data) => {
      if (data && data.strokes) {
        console.log(` Loaded ${data.strokes.length} strokes`);
        dispatch(setPaths(data.strokes));
      }
    });

    return () => {
      console.log(' Disconnecting from room:', roomId);
      socket.disconnect();
    };
  }, [roomId, dispatch]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (event) => {
        const { locationX, locationY } = event.nativeEvent;
        if (locationX !== undefined && locationY !== undefined) {
          const newPoint = `${locationX.toFixed(1)},${locationY.toFixed(1)}`;
          pathRef.current.push(newPoint);
          setCurrentPath((prev) => [...prev, newPoint]);
        }
      },
      onPanResponderRelease: () => {
        if (pathRef.current.length > 1 && socketRef.current) {
          // Construct the SVG path string
          const strokeData = `M ${pathRef.current.join(' L ')}`;
          
          // A. Update local UI immediately
          dispatch(addRemotePath(strokeData)); 

          // B. EMIT: Send with room context for collaboration
          const payload = { 
            roomId: String(roomIdRef.current), 
            stroke: strokeData 
          };
          
          socketRef.current.emit('draw-stroke', payload);
          console.log(' Broadcasted to Room:', roomIdRef.current);
        }
        
        // Clean up temporary local drawing state
        pathRef.current = [];
        setCurrentPath([]);
      },
    })
  ).current;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.statusText}>Room: {roomId}</Text>
          <Text style={styles.collabText}>● Online Collaboration</Text>
        </View>
      </View>
      <View style={styles.canvasContainer} {...panResponder.panHandlers}>
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          {paths.map((path, index) => (
            <Path 
              key={`path-${index}`} 
              d={path} 
              stroke="black" 
              strokeWidth={3} 
              fill="none" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
            />
          ))}
          {currentPath.length > 0 && (
            <Path 
              d={`M ${currentPath.join(' L ')}`} 
              stroke="red" 
              strokeWidth={3} 
              fill="none" 
              strokeLinecap="round" 
            />
          )}
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { 
    paddingTop: 50, paddingBottom: 10, paddingHorizontal: 20, 
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#f8f9fa', borderBottomWidth: 1, borderColor: '#ddd'
  },
  statusText: { fontWeight: 'bold' },
  collabText: { fontSize: 11, color: 'green', fontWeight: '600', marginTop: 2 },
  canvasContainer: { flex: 1 }
});

export default WhiteboardCanvas;