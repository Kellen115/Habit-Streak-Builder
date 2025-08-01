import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Button,
  TextInput,
  StyleSheet,
  Alert,
  Platform
} from 'react-native';

export default function HomeScreen({ navigation }) {  
  const [habits, setHabits] = useState([
    { id: '1', name: 'Don\'t bite fingernails', completed: false },
    { id: '2', name: 'Exercise', completed: false },
    { id: '3', name: 'Complete 1 goal today', completed: false },
  ]);

  const [editMode, setEditMode] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [newHabit, setNewHabit] = useState('');
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [editedHabitName, setEditedHabitName] = useState('');

  const toggleHabit = (id) => {
    setHabits((prev) => {
      const updated = prev.map((habit) =>
        habit.id === id ? { ...habit, completed: !habit.completed } : habit
      );

      const justCompleted = updated.find(h => h.id === id)?.completed;

      if (justCompleted) {
        updateStreakData();
      }

      return updated;
    });
  };

  useEffect(() => {
    const loadHabits = async () => {
      try {
        const stored = await AsyncStorage.getItem('habits');
        if (stored) {
          setHabits(JSON.parse(stored));
        }
      } catch (error) {
        console.error('Error loading habits:', error);
      }
    };

    loadHabits();
  }, []);

  useEffect(() => {
    const saveHabits = async () => {
      try {
        await AsyncStorage.setItem('habits', JSON.stringify(habits));
      } catch (error) {
        console.error('Error saving habits:', error);
      }
    };

    saveHabits();
  }, [habits]);


  const deleteHabit = (id) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to delete this habit?');
      if (confirmed) {
        setHabits((prev) => prev.filter((habit) => habit.id !== id));
      }
    } else {
      Alert.alert('Delete Habit', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setHabits((prev) => prev.filter((habit) => habit.id !== id));
          },
        },
      ]);
    }
  };


  const editHabit = (id, currentName) => {
    setEditingHabitId(id);
    setEditedHabitName(currentName);
  };

  const addHabit = () => {
    if (newHabit.trim()) {
      setHabits((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          name: newHabit,
          completed: false,
        },
      ]);
      setNewHabit('');
      setShowInput(false);
    }
  };

  const renderHabit = ({ item }) => (
    <View style={styles.habitCard}>
      {editingHabitId === item.id ? (
        <View style={{ flex: 1 }}>
          <TextInput
            style={styles.input}
            value={editedHabitName}
            onChangeText={setEditedHabitName}
            placeholder="Edit habit name"
          />
          <View style={styles.inlineButtons}>
            <Button
              title="Save"
              onPress={() => {
                setHabits((prev) =>
                  prev.map((habit) =>
                    habit.id === editingHabitId ? { ...habit, name: editedHabitName } : habit
                  )
                );
                setEditingHabitId(null);
                setEditedHabitName('');
              }}
            />
            <Button
              title="Cancel"
              color="gray"
              onPress={() => {
                setEditingHabitId(null);
                setEditedHabitName('');
              }}
            />
          </View>
        </View>
      ) : (
        <TouchableOpacity onPress={() => toggleHabit(item.id)} style={styles.habitInfo}>
          <Text style={[styles.habitText, item.completed && styles.habitCompleted]}>
            {item.name}
          </Text>
        </TouchableOpacity>
      )}

      {editMode && (
        <View style={styles.actions}>
          {editingHabitId !== item.id && (
            <Button title="✏️" onPress={() => editHabit(item.id, item.name)} />
          )}
          <Button title="🗑️" color="red" onPress={() => deleteHabit(item.id)} />
        </View>
      )}
    </View>
  );


  const updateStreakData = async () => {
    const today = dayjs().format('YYYY-MM-DD');

    try {
      const lastDate = await AsyncStorage.getItem('@lastCompletedDate');

      if (lastDate !== today) {
        await AsyncStorage.setItem('@lastCompletedDate', today);

        const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');

        let currentStreak = parseInt(await AsyncStorage.getItem('@currentStreak')) || 0;
        let longestStreak = parseInt(await AsyncStorage.getItem('@longestStreak')) || 0;

        if (lastDate === yesterday) {
          currentStreak += 1;
        } else {
          currentStreak = 1;
        }

        if (currentStreak > longestStreak) {
          longestStreak = currentStreak;
        }

        await AsyncStorage.setItem('@currentStreak', currentStreak.toString());
        await AsyncStorage.setItem('@longestStreak', longestStreak.toString());
      }
    } catch (e) {
      console.error('Error updating streak:', e);
    }
  };



  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>Today's Habits</Text>
        <Button
          title={editMode ? 'Done' : 'Edit Habits'}
          onPress={() => setEditMode((prev) => !prev)}
        />
      </View>

      <FlatList
        data={habits}
        renderItem={renderHabit}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {!showInput && (
        <Button title="+ Add Habit" onPress={() => setShowInput(true)} color="#32964aff" />
      )}
      {showInput && (
        <View style={styles.addHabitContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter new habit"
            value={newHabit}
            onChangeText={setNewHabit}
          />
          <View style={styles.inlineButtons}>
            <Button title="Save" onPress={addHabit} />
            <Button title="Cancel" color="gray" onPress={() => {
              setShowInput(false);
              setNewHabit('');
            }} />
          </View>
        </View>
      )}

      <View style={{ marginTop: 20, marginBottom: 20 }}>
        <Button title="View My Streaks" onPress={() => navigation.navigate('My Streaks')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#ffac92ff' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  header: { fontSize: 28, fontWeight: 'bold', color: 'black' },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  habitInfo: { flex: 1 },
  habitText: { fontSize: 18 },
  habitCompleted: { textDecorationLine: 'line-through', color: 'gray' },
  actions: { flexDirection: 'row', gap: 8 },
  addHabitContainer: {
    marginTop: 20,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  inlineButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
