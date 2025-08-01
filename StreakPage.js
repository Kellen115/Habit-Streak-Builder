import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

function getBadgeForStreak(streak) {
  if (streak >= 30) return { emoji: '🚀', label: 'Habit Master' };
  if (streak >= 14) return { emoji: '⚡', label: 'On Fire!' };
  if (streak >= 7) return { emoji: '🔥', label: 'One Week Streak' };
  if (streak >= 5) return { emoji: '🛠️', label: 'Habit Builder' };
  if (streak >= 3) return { emoji: '📣', label: 'Finding Rhythm' };
  if (streak >= 1) return { emoji: '🌱', label: 'Started Strong' };
  return { emoji: '⏳', label: 'No Streak Yet' };
}

export default function StreakPage() {
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [lastCompleted, setLastCompleted] = useState(null);

  useEffect(() => {
    const loadStreakData = async () => {
      try {
        const current = await AsyncStorage.getItem('@currentStreak');
        const longest = await AsyncStorage.getItem('@longestStreak');
        const last = await AsyncStorage.getItem('@lastCompletedDate');

        setCurrentStreak(parseInt(current) || 0);
        setLongestStreak(parseInt(longest) || 0);
        setLastCompleted(last || 'Never');
      } catch (e) {
        console.error('Failed to load streak data:', e);
      }
    };

    loadStreakData();
  }, []);

  const badge = getBadgeForStreak(currentStreak);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔥 Your Streaks 🔥</Text>
      
      <Text style={styles.infoText}>Current Streak: {currentStreak} days</Text>
      <Text style={styles.infoText}>Longest Streak: {longestStreak} days</Text>
      <Text style={styles.infoText}>Last Logged: {lastCompleted}</Text>

      <View style={styles.badgeContainer}>
        <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
        <Text style={styles.badgeLabel}>{badge.label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffac92ff',
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  infoText: {
    fontSize: 20,
    marginVertical: 6,
  },
  badgeContainer: {
    marginTop: 40,
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  badgeEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  badgeLabel: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
