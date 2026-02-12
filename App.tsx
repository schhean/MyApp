import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
  FlatList,
  Alert,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ok123.

// On définit à quoi ressemble une "Note"
interface Note {
  id: string;
  content: string;
  date: string;
}

function App(): React.JSX.Element {
  const [text, setText] = useState<string>('');
  const [notes, setNotes] = useState<Note[]>([]); // Notre liste de notes

  // Charger les notes au démarrage de l'app
  useEffect(() => {
    loadNotes();
  }, []);

  // Sauvegarder la liste complète dans le téléphone
  const saveNotesToStorage = async (notesToSave: Note[]) => {
    try {
      const jsonValue = JSON.stringify(notesToSave); // On transforme le tableau en texte
      await AsyncStorage.setItem('@mes_notes_liste', jsonValue);
    } catch (e) {
      console.error("Erreur de sauvegarde", e);
    }
  };

  // Lire les notes depuis le téléphone
  const loadNotes = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@mes_notes_liste');
      if (jsonValue != null) {
        setNotes(JSON.parse(jsonValue)); // On re-transforme le texte en tableau
      }
    } catch (e) {
      console.error("Erreur de lecture", e);
    }
  };

  // Ajouter une note
  const addNote = () => {
    if (text.trim().length === 0) {
      Alert.alert("Erreur", "La note ne peut pas être vide");
      return;
    }

    const newNote: Note = {
      id: Date.now().toString(), // Un ID unique basé sur l'heure
      content: text,
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
    };

    const newNotesList = [newNote, ...notes]; // On ajoute la nouvelle note au début
    setNotes(newNotesList); // Mise à jour de l'affichage
    saveNotesToStorage(newNotesList); // Sauvegarde physique
    setText(''); // On vide le champ texte
  };

  // Supprimer une note
  const deleteNote = (id: string) => {
    const newNotesList = notes.filter(note => note.id !== id);
    setNotes(newNotesList);
    saveNotesToStorage(newNotesList);
  };

  // Le rendu d'une seule note dans la liste
  const renderNoteItem = ({ item }: { item: Note }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.cardText}>{item.content}</Text>
        <Text style={styles.cardDate}>{item.date}</Text>
      </View>
      <TouchableOpacity 
        onPress={() => deleteNote(item.id)} 
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>X</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Mes notes persistantes</Text>
      </View>

      {/* Zone de saisie */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Nouvelle note..."
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity style={styles.addButton} onPress={addNote}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Liste des notes */}
      <FlatList
        data={notes}
        renderItem={renderNoteItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Aucune note pour le moment.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7', // Gris clair style iOS
  },
  header: {
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#000',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#FFF',
    alignItems: 'center',
    marginBottom: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    padding: 12,
    borderRadius: 10,
    fontSize: 16,
    marginRight: 10,
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 15,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // Ombres
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardContent: {
    flex: 1,
  },
  cardText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  cardDate: {
    fontSize: 12,
    color: '#999',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  deleteText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#999',
    fontSize: 16,
  },
});

export default App;