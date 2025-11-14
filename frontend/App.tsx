import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  ScrollView,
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

type RecipeIngredient = {
  name: string;
  amount: string;
  unit: string;
  notes: string;
};

type IngredientMacros = {
  ingredient: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
};

type RecipeRunResult = {
  title: string;
  servings: string;
  ingredients: RecipeIngredient[];
  steps: string[];
  notes: string[];
  macros: IngredientMacros[];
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
  const [result, setResult] = useState<RecipeRunResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const formatMacro = (value: number | null, suffix = '') => {
    if (value === null || typeof value === 'undefined') {
      return 'N/A';
    }
    return `${Math.round(value)}${suffix}`;
  };

  const handleSubmit = useCallback(() => {
    if (!url.trim()) {
      Alert.alert('Recify', 'Drop in a recipe URL first.');
      return;
    }

    const run = async () => {
      try {
        setSubmitting(true);
        setError(null);
        setResult(null);
        const response = await fetch(`${API_URL}/recipes/run`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url }),
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.detail || 'Unable to parse that recipe');
        }

        const data = await response.json();
        setResult(data);
        setUrl('');
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSubmitting(false);
      }
    };

    run();
  }, [url]);

  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Add Recipe</Text>
        <Text style={styles.subtitle}>Paste any TikTok link and we will pull the recipe + macros.</Text>

        <TextInput
          style={styles.input}
          placeholder="https://www.tiktok.com/..."
          placeholderTextColor="#6d758f"
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          keyboardType="url"
        />

        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={submitting}>
          <Text style={styles.buttonText}>{submitting ? 'Analyzing…' : 'Parse Recipe'}</Text>
        </TouchableOpacity>

        {submitting && (
          <View style={styles.inlineLoading}>
            <ActivityIndicator color="#f25c54" />
            <Text style={styles.loadingText}>Crunching the numbers...</Text>
          </View>
        )}

        {error && <Text style={styles.error}>{error}</Text>}

        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>{result.title}</Text>
            {!!result.servings && (
              <Text style={styles.resultSubtitle}>Servings: {result.servings}</Text>
            )}

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              {result.ingredients.length === 0 && (
                <Text style={styles.emptyLabel}>No ingredients returned.</Text>
              )}
              {result.ingredients.map((ingredient, index) => (
                <View key={`${ingredient.name}-${index}`} style={styles.ingredientRow}>
                  <Text style={styles.ingredientName}>{ingredient.name}</Text>
                  <Text style={styles.ingredientDetails}>
                    {[ingredient.amount, ingredient.unit].filter(Boolean).join(' ')}
                    {ingredient.notes ? ` • ${ingredient.notes}` : ''}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Steps</Text>
              {result.steps.length === 0 && <Text style={styles.emptyLabel}>No steps returned.</Text>}
              {result.steps.map((step, index) => (
                <Text key={index} style={styles.stepText}>
                  {index + 1}. {step}
                </Text>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Macros (per 100g)</Text>
              {result.macros.length === 0 && <Text style={styles.emptyLabel}>No macros found.</Text>}
              {result.macros.map((macro, index) => (
                <View key={`${macro.ingredient}-${index}`} style={styles.macroCard}>
                  <Text style={styles.macroIngredient}>{macro.ingredient}</Text>
                  <Text style={styles.macroLine}>
                    Calories: <Text style={styles.macroValue}>{formatMacro(macro.calories)}</Text>
                  </Text>
                  <Text style={styles.macroLine}>
                    Protein: <Text style={styles.macroValue}>{formatMacro(macro.protein, 'g')}</Text>
                  </Text>
                  <Text style={styles.macroLine}>
                    Carbs: <Text style={styles.macroValue}>{formatMacro(macro.carbs, 'g')}</Text>
                  </Text>
                  <Text style={styles.macroLine}>
                    Fat: <Text style={styles.macroValue}>{formatMacro(macro.fat, 'g')}</Text>
                  </Text>
                </View>
              ))}
            </View>

            {result.notes.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Notes</Text>
                {result.notes.map((note, idx) => (
                  <Text key={idx} style={styles.noteText}>
                    • {note}
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}
      </ScrollView>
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
  scrollContent: {
    paddingBottom: 48,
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
  inlineLoading: {
    marginTop: 16,
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultCard: {
    backgroundColor: '#1b1f2b',
    borderRadius: 18,
    padding: 20,
    marginTop: 24,
  },
  resultTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  resultSubtitle: {
    color: '#a8b0c8',
    marginTop: 4,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  ingredientRow: {
    marginBottom: 10,
  },
  ingredientName: {
    color: '#fff',
    fontWeight: '600',
  },
  ingredientDetails: {
    color: '#a8b0c8',
    fontSize: 12,
  },
  emptyLabel: {
    color: '#a8b0c8',
    fontStyle: 'italic',
  },
  stepText: {
    color: '#fff',
    marginBottom: 8,
    lineHeight: 20,
  },
  macroCard: {
    backgroundColor: '#141823',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  macroIngredient: {
    color: '#fff',
    fontWeight: '600',
    marginBottom: 8,
  },
  macroLine: {
    color: '#a8b0c8',
    marginBottom: 4,
  },
  macroValue: {
    color: '#fff',
    fontWeight: '600',
  },
  noteText: {
    color: '#a8b0c8',
    marginBottom: 6,
    lineHeight: 18,
  },
});
