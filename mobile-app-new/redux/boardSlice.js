import { createSlice } from '@reduxjs/toolkit';



const boardSlice = createSlice({
  name: 'board',
  initialState: {
    paths: [],
  },
  reducers: {
    // REPLACEMENT:FOR ROOM SWITCHING AND INITIAL PERSISTENCE
    setPaths: (state, action) => {
      state.paths = action.payload; 
    },

    //ADDITION:REALTIME SYNC AND LOCAL DRAWING
    addRemotePath: (state, action) => {
      state.paths.push(action.payload);
    },

    //CLEANUP:TO CLEAN THE BOARD MANUALLY
    clearBoard: (state) => {
      state.paths = [];
    },
  },
});

export const { setPaths, addRemotePath, clearBoard } = boardSlice.actions;
export default boardSlice.reducer;