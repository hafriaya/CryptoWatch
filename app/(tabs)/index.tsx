import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// 📦 Import des modules externes (Module 4 & 5)
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Clé pour le stockage local
const FAVORITES_KEY = '@my_favorites_ids';

// Types pour TypeScript
interface User {
  id: number;
  name: string;
  email: string;
}

export default function HomeScreen() {
  // --- ÉTATS (STATE) ---
  const [users, setUsers] = useState<User[]>([]); // Données API
  const [favorites, setFavorites] = useState<number[]>([]); // Liste des ID favoris
  const [isLoading, setIsLoading] = useState(true); // Indicateur de chargement
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false); // Filtre favoris
  const [newUserName, setNewUserName] = useState(''); // Nom du nouvel utilisateur
  const [newUserEmail, setNewUserEmail] = useState(''); // Email du nouvel utilisateur
  const [isAddingUser, setIsAddingUser] = useState(false); // Indicateur d'ajout

  // --- CYCLE DE VIE (EFFECTS) ---
  useEffect(() => {
    loadData();
  }, []); // [] = S'exécute une seule fois au montage

  // --- LOGIQUE MÉTIER ---

  // 1. Fonction pour charger les données (API + Storage)
  const loadData = async () => {
    setIsLoading(true);
    try {
      // A. Appel API avec Axios (Module 4)
      const response = await axios.get<User[]>('https://jsonplaceholder.typicode.com/users');
      setUsers(response.data);

      // B. Chargement des favoris locaux (Module 5)
      const storedFavs = await AsyncStorage.getItem(FAVORITES_KEY);
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs)); // Conversion JSON -> Tableau
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données');
      console.error(error);
    } finally {
      setIsLoading(false); // Arrêt du chargement quoi qu'il arrive
    }
  };

  // 2. Gestion des Favoris (Ajout/Retrait + Persistance)
  const toggleFavorite = async (userId: number) => {
    try {
      let newFavorites: number[];
      if (favorites.includes(userId)) {
        // Si déjà favori, on le retire
        newFavorites = favorites.filter((id) => id !== userId);
      } else {
        // Sinon, on l'ajoute
        newFavorites = [...favorites, userId];
      }

      // Mise à jour du State (Interface réactive)
      setFavorites(newFavorites);

      // Mise à jour du Storage (Persistance)
      // JSON.stringify est obligatoire car AsyncStorage ne stocke que des Strings
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Erreur de sauvegarde', error);
    }
  };

  // 3. Fonction pour effacer tous les favoris (Défi Sécurité)
  const clearAllFavorites = async () => {
    Alert.alert(
      'Confirmation',
      'Voulez-vous vraiment effacer tous les favoris ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(FAVORITES_KEY);
              setFavorites([]);
              Alert.alert('Succès', 'Tous les favoris ont été effacés');
            } catch (error) {
              console.error('Erreur lors de l\'effacement', error);
              Alert.alert('Erreur', 'Impossible d\'effacer les favoris');
            }
          },
        },
      ]
    );
  };

  // 4. Fonction pour ajouter un nouvel utilisateur (Défi API POST)
  const addNewUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setIsAddingUser(true);
    try {
      const response = await axios.post<User>('https://jsonplaceholder.typicode.com/users', {
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        username: newUserName.trim().toLowerCase().replace(/\s+/g, ''),
      });

      // L'API JSONPlaceholder renvoie un objet avec un ID généré
      const newUser: User = {
        id: response.data.id,
        name: response.data.name,
        email: response.data.email,
      };

      // Ajouter le nouvel utilisateur à la liste
      setUsers([...users, newUser]);

      // Réinitialiser les champs du formulaire
      setNewUserName('');
      setNewUserEmail('');

      Alert.alert('Succès', 'Utilisateur ajouté avec succès !');
    } catch (error) {
      console.error('Erreur lors de l\'ajout', error);
      Alert.alert('Erreur', 'Impossible d\'ajouter l\'utilisateur');
    } finally {
      setIsAddingUser(false);
    }
  };

  // 5. Fonction pour filtrer les utilisateurs (Défi Filtrage)
  const getFilteredUsers = () => {
    if (showFavoritesOnly) {
      return users.filter((user) => favorites.includes(user.id));
    }
    return users;
  };

  // --- RENDU GRAPHIQUE (RENDER) ---

  // Composant pour un item de la liste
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
          style={[styles.favButton, isFav ? styles.favActive : styles.favInactive]}
        >
          <Text style={styles.favText}>{isFav ? '★' : '☆'}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // Affichage principal
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Mon Répertoire API</Text>

      {/* Formulaire d'ajout d'utilisateur (Défi API POST) */}
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Ajouter un utilisateur</Text>
        <TextInput
          style={styles.input}
          placeholder="Nom"
          value={newUserName}
          onChangeText={setNewUserName}
          editable={!isAddingUser}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={newUserEmail}
          onChangeText={setNewUserEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isAddingUser}
        />
        <TouchableOpacity
          style={[styles.addButton, isAddingUser && styles.addButtonDisabled]}
          onPress={addNewUser}
          disabled={isAddingUser}
        >
          {isAddingUser ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.addButtonText}>Ajouter</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Boutons de contrôle */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[styles.controlButton, showFavoritesOnly && styles.controlButtonActive]}
          onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
        >
          <Text style={styles.controlButtonText}>
            {showFavoritesOnly ? 'Afficher tous' : 'Afficher seulement les favoris'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.clearButton]}
          onPress={clearAllFavorites}
        >
          <Text style={styles.controlButtonText}>Effacer tout</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        // Affichage du spinner pendant le chargement
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text>Chargement des contacts...</Text>
        </View>
      ) : (
        <FlatList
          data={getFilteredUsers()}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {showFavoritesOnly ? 'Aucun favori pour le moment' : 'Aucun utilisateur'}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 40,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  formContainer: {
    backgroundColor: 'white',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  addButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: '#ccc',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  controlButton: {
    backgroundColor: '#e0e0e0',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  controlButtonActive: {
    backgroundColor: '#fff3cd',
  },
  clearButton: {
    backgroundColor: '#ffebee',
  },
  controlButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2, // Ombre Android
    shadowColor: '#000', // Ombre iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  favButton: {
    padding: 10,
    borderRadius: 20,
  },
  favActive: {
    backgroundColor: '#fff3cd',
  }, // Jaune clair
  favInactive: {
    backgroundColor: '#f0f0f0',
  }, // Gris clair
  favText: {
    fontSize: 24,
    color: '#f1c40f',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});
