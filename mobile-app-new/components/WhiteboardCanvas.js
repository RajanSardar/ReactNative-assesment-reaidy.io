import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Text, PanResponder } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useDispatch, useSelector } from 'react-redux';
import { addRemotePath, setPaths } from '../redux/boardSlice';
import io from 'socket.io-client';

//MAIN WHITEBOARD COMPONENT
const WhiteboardCanvas = ({ roomId }) => {
  const dispatch = useDispatch();
  const paths = useSelector((state) => state.board.paths);

  const [currentPath, setCurrentPath] = useState([]);
  
  const pathRef = useRef([]); 
  const socketRef = useRef(null);
  const roomIdRef = useRef(roomId);

  // Sync the ref with the roomId prop whenever it changes
  useEffect(() => {
    roomIdRef.current = roomId;
  }, [roomId]);

  useEffect(() => {
    //PREVENTS DRAWINGS FROM PREVIOUS ROOM SHOWING
    dispatch(setPaths([]));

    //CONNECTS TO BACKEND
    const socket = io('http://192.168.0.102:3000', {
  transports: ['websocket'],
  forceNew: true,
}); 

    socketRef.current = socket;

    //TO LISTEN:TO SYNC REMOTE DRAWING
    socket.on('draw-stroke', (data) => {
      dispatch(addRemotePath(data.stroke));
    });

    //TO RESTORE:LOAD EXISTING HISTORY IN ATLAS
    socket.on('load-board', (data) => {
      if (data && data.strokes) {
        console.log(` Loaded ${data.strokes.length} strokes`);
        dispatch(setPaths(data.strokes));
      }
    });

    socket.on('connect', () => {
      socket.emit('join-room', roomId.toString());
    });

    return () => {
      console.log(' Disconnecting from room:', roomId);
      socket.off('draw-stroke');
      socket.off('load-board');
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
      //RUNS WHEN USER LIFT THEIR FINGER AFTER DRAWING AND FINALIZES THE STROKES AND SHARES WITH OTHERS
      onPanResponderRelease: () => {
        if (pathRef.current.length > 1 && socketRef.current) {
          const strokeData = `M ${pathRef.current.join(' L ')}`;
        
          dispatch(addRemotePath(strokeData)); 

          const payload = { 
            roomId: String(roomIdRef.current), 
            stroke: strokeData 
          };
          
          socketRef.current.emit('draw-stroke', payload);
          console.log(' Broadcasted to Room:', roomIdRef.current);
        }
         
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


// FOR STYLING OF CANAVS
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