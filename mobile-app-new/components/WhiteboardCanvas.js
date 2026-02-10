import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, PanResponder } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSelector, useDispatch } from 'react-redux';
// Ensure these actions are exported from your boardSlice.js
import { addRemotePath, setPaths, clearPaths } from '../redux/boardSlice';
import io from 'socket.io-client';

const WhiteboardCanvas = ({ roomId }) => {
  const dispatch = useDispatch();
  const paths = useSelector((state) => state.board.paths);
  const [currentPath, setCurrentPath] = useState([]);
  const socketRef = useRef();

  useEffect(() => {
  const socket = io('http://192.168.0.109:3000');
  socketRef.current = socket;

  socket.on('connect', () => {
    console.log("Connected to server. Joining room:", roomId);
    socket.emit('join-room', roomId);
  });

  socket.on('load-board', (savedStrokes) => {
    console.log("Persistence Triggered: Received", savedStrokes.length, "strokes");
    dispatch(setPaths(savedStrokes)); // This must update the Redux store
  });

  socket.on('draw-stroke', (stroke) => {
    dispatch(addRemotePath(stroke));
  });

  return () => {
    socket.disconnect();
    dispatch(clearPaths());
  };
}, [roomId, dispatch]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (event, gestureState) => {
        // Track finger movement
        const newPoint = `${gestureState.moveX},${gestureState.moveY}`;
        setCurrentPath((prev) => [...prev, newPoint]);
      },
      onPanResponderRelease: () => {
        if (currentPath.length > 0) {
          const stroke = currentPath.join(' ');
          const data = { roomId, stroke };

          // Real-time broadcast
          socketRef.current.emit('draw-stroke', data);

          // Save to MongoDB Persistence
          socketRef.current.emit('save-drawing', data); 
          
          // Update local UI state via Redux
          dispatch(addRemotePath(stroke));
          setCurrentPath([]);
        }
      }
    })
  ).current;

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Svg style={StyleSheet.absoluteFill}>
        {/* Render persistent strokes from Redux */}
        {paths.map((path, index) => (
          <Path key={index} d={`M ${path}`} stroke="black" strokeWidth={3} fill="none" />
        ))}
        {/* Render the line currently being drawn */}
        {currentPath.length > 0 && (
          <Path d={`M ${currentPath.join(' ')}`} stroke="red" strokeWidth={3} fill="none" />
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});

export default WhiteboardCanvas;