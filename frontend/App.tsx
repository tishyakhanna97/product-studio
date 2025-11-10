import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000';

const Tab = createBottomTabNavigator();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0e1016',
    card: '#141823',
    text: '#fff',
    border: '#141823',
  },
};

const tabScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: '#f25c54',
  tabBarInactiveTintColor: '#a8b0c8',
  tabBarStyle: {
    backgroundColor: '#141823',
    borderTopColor: '#1f2535',
    paddingBottom: 6,
    height: 64,
  },
  tabBarLabelStyle: {
    fontSize: 12,
  },
};

type Recipe = {
  id: number;
  name: string;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
};

function FeedScreen() {
  return (
    <SafeAreaView style={styles.screenContainer}>
      <View style={styles.emptyState}>
        <Text style={styles.title}>Feed</Text>
        <Text style={styles.subtitle}>Coming soon. Fresh stories are baking! 🍰</Text>
      </View>
    </SafeAreaView>
  );
}

function AddRecipeScreen() {
  const [url, setUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(() => {
    if (!url.trim()) {
      Alert.alert('Recify', 'Drop in a recipe URL first.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      Alert.alert('Recify', 'Thanks! We will fetch that recipe soon.');
      setUrl('');
      setSubmitting(false);
    }, 600);
  }, [url]);

  return (
    <SafeAreaView style={styles.screenContainer}>
      <Text style={styles.title}>Add Recipe</Text>
      <Text style={styles.subtitle}>Paste any public recipe link and we will parse the macros.</Text>

      <TextInput
        style={styles.input}
        placeholder="https://example.com/favorite-recipe"
        placeholderTextColor="#6d758f"
        value={url}
        onChangeText={setUrl}
        autoCapitalize="none"
        keyboardType="url"
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={submitting}>
        <Text style={styles.buttonText}>{submitting ? 'Submitting…' : 'Save Recipe'}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function RecipesScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRecipes = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`${API_URL}/recipes`);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Unable to load recipes');
      }

      const data = await response.json();
      setRecipes(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  const renderRecipe = ({ item }: { item: Recipe }) => (
    <View style={styles.recipeCard}>
      <Text style={styles.recipeName}>{item.name}</Text>
      <View style={styles.macrosRow}>
        <Text style={styles.macroLabel}>
          Protein: <Text style={styles.macroValue}>{item.macros.protein}g</Text>
        </Text>
        <Text style={styles.macroLabel}>
          Carbs: <Text style={styles.macroValue}>{item.macros.carbs}g</Text>
        </Text>
        <Text style={styles.macroLabel}>
          Fat: <Text style={styles.macroValue}>{item.macros.fat}g</Text>
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f25c54" />
        <Text style={styles.loadingText}>Loading recipes...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screenContainer}>
      <Text style={styles.title}>Your Recipes</Text>
      <Text style={styles.subtitle}>Fresh ideas curated for you</Text>
      {error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderRecipe}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadRecipes();
            }}
            tintColor="#f25c54"
          />
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator screenOptions={tabScreenOptions}>
        <Tab.Screen name="Feed" component={FeedScreen} />
        <Tab.Screen name="Add Recipe" component={AddRecipeScreen} />
        <Tab.Screen name="Your Recipes" component={RecipesScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: '#0e1016',
    padding: 24,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0e1016',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    color: '#a8b0c8',
    fontSize: 14,
    marginBottom: 24,
  },
  error: {
    color: '#f25c54',
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 32,
  },
  recipeCard: {
    backgroundColor: '#1b1f2b',
    borderRadius: 18,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  recipeName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroLabel: {
    color: '#a8b0c8',
    fontSize: 12,
  },
  macroValue: {
    color: '#fff',
    fontWeight: '600',
  },
  separator: {
    height: 16,
  },
  input: {
    backgroundColor: '#10121a',
    color: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1f2535',
  },
  button: {
    backgroundColor: '#f25c54',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
