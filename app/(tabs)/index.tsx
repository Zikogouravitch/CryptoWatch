import React, { useState, useEffect } from 'react';
import {
  StyleSheet, Text, View, FlatList, TouchableOpacity,
  ActivityIndicator, SafeAreaView, Alert, TextInput
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// -------- TYPES --------
interface User {
  id: number;
  name: string;
  email: string;
}

const FAVORITES_KEY = '@my_favorites_ids';

export default function App() {
  // -------- STATES --------
  const [users, setUsers] = useState<User[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showOnlyFavs, setShowOnlyFavs] = useState<boolean>(false);

  // POST form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');

  // -------- LIFECYCLE --------
  useEffect(() => {
    loadData();
  }, []);

  // -------- LOGIC --------
  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get<User[]>(
        'https://jsonplaceholder.typicode.com/users'
      );
      setUsers(response.data);

      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs) as number[]);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (userId: number) => {
    try {
      const newFavorites = favorites.includes(userId)
        ? favorites.filter(id => id !== userId)
        : [...favorites, userId];

      setFavorites(newFavorites);
      await AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(newFavorites)
      );
    } catch (error) {
      console.error('Erreur de sauvegarde', error);
    }
  };

  // -------- DÉFI 2 : CLEAR --------
  const clearAll = async () => {
    Alert.alert(
      'Confirmation',
      'Effacer tous les favoris ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(FAVORITES_KEY);
            setFavorites([]);
          }
        }
      ]
    );
  };

  // -------- DÉFI 3 : POST --------
  const addFakeUser = async () => {
    if (!newName || !newEmail) {
      Alert.alert('Erreur', 'Nom et email requis');
      return;
    }

    try {
      const response = await axios.post<User>(
        'https://jsonplaceholder.typicode.com/users',
        {
          name: newName,
          email: newEmail
        }
      );

      setUsers(prev => [...prev, response.data]);
      setNewName('');
      setNewEmail('');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d’ajouter utilisateur');
      console.error(error);
    }
  };

  // -------- FILTER --------
  const displayedUsers = showOnlyFavs
    ? users.filter(u => favorites.includes(u.id))
    : users;

  // -------- RENDER ITEM --------
  const renderItem = ({ item }: { item: User }) => {
    const isFav = favorites.includes(item.id);
    return (
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>
        <TouchableOpacity
          onPress={() => toggleFavorite(item.id)}
          style={[
            styles.favButton,
            isFav ? styles.favActive : styles.favInactive
          ]}
        >
          <Text style={styles.favText}>{isFav ? '★' : '☆'}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // -------- UI --------
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mon Répertoire API</Text>

      {/* FORM POST */}
      <View style={styles.form}>
        <TextInput
          placeholder="Nom"
          value={newName}
          onChangeText={setNewName}
          style={styles.input}
        />
        <TextInput
          placeholder="Email"
          value={newEmail}
          onChangeText={setNewEmail}
          style={styles.input}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addFakeUser}>
          <Text style={styles.btnText}>Ajouter utilisateur</Text>
        </TouchableOpacity>
      </View>

      {/* BUTTONS */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => setShowOnlyFavs(!showOnlyFavs)}
        >
          <Text style={styles.btnText}>
            {showOnlyFavs ? 'Voir tous' : 'Favoris'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, styles.danger]}
          onPress={clearAll}
        >
          <Text style={styles.btnText}>Effacer tout</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={displayedUsers}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </SafeAreaView>
  );
}

// -------- STYLES --------
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f5f5f5' },
  header: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },

  form: { marginBottom: 10 },
  input: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6
  },
  addBtn: {
    backgroundColor: '#3498db',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center'
  },

  actions: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 },
  actionBtn: {
    backgroundColor: '#2ecc71',
    padding: 10,
    borderRadius: 8
  },
  danger: { backgroundColor: '#e74c3c' },

  btnText: { color: 'white', fontWeight: 'bold' },

  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  name: { fontWeight: 'bold' },
  email: { color: '#555' },
  favButton: { padding: 8 },
  favActive: { backgroundColor: '#fff3cd' },
  favInactive: { backgroundColor: '#eee' },
  favText: { fontSize: 22, color: '#f1c40f' }
});
