import React, { useState } from 'react';
import { StyleSheet, View, TextInput, Button, Text } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { store } from './redux/store';
import WhiteboardCanvas from './components/WhiteboardCanvas';

export default function App() {
  const [roomId, setRoomId] = useState('');
  const [isJoined, setIsJoined] = useState(false);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1 }}>
          {!isJoined ? (
            <View style={styles.joinContainer}>
              <Text style={styles.title}>Real-Time Whiteboard</Text>
              <TextInput
                style={styles.input}
                placeholder="Room ID"
                value={roomId}
                onChangeText={setRoomId}
              />
              <Button title="Join" onPress={() => setIsJoined(true)} />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <Button title="Leave" onPress={() => setIsJoined(false)} color="red" />
              <WhiteboardCanvas roomId={roomId} />
            </View>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  joinContainer: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 24, textAlign: 'center', marginBottom: 20 },
  input: { borderWeight: 1, borderColor: '#ccc', borderWidth: 1, padding: 10, marginBottom: 20 }
});