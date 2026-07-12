import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TextInput, 
  ScrollView, 
  Pressable, 
  RefreshControl,
  SafeAreaView
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { dbService } from '../../services/dbService';
import { SPECIALIZATIONS } from '../../services/mockData';
import DoctorCard from '../../components/DoctorCard';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

export const HomeScreen = ({ navigation }) => {
  const { userData } = useAuth();
  const { theme } = useTheme();
  
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    filterDoctorsList();
  }, [searchQuery, selectedSpecialization, doctors]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const data = await dbService.getDoctors();
      setDoctors(data);
    } catch (e) {
      console.error("Failed to load doctors:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await dbService.getDoctors();
      setDoctors(data);
    } catch (e) {
      console.error("Failed to refresh doctors:", e);
    } finally {
      setRefreshing(false);
    }
  };

  const filterDoctorsList = () => {
    let list = [...doctors];
    
    // Apply search filter
    if (searchQuery.trim() !== '') {
      list = list.filter(doc => 
        doc.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply specialization filter
    if (selectedSpecialization !== 'All') {
      list = list.filter(doc => 
        doc.specialization.toLowerCase() === selectedSpecialization.toLowerCase()
      );
    }

    setFilteredDoctors(list);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      {/* Greetings section */}
      <View style={styles.greetingRow}>
        <View>
          <Text style={[styles.greetingLabel, { color: theme.colors.textSecondary }]}>Welcome Back</Text>
          <Text style={[styles.userName, { color: theme.colors.text }]}>
            {userData ? `Hi, ${userData.name}` : 'Hi, Guest'} 👋
          </Text>
        </View>
        <Pressable 
          onPress={() => navigation.navigate('ProfileTab')}
          style={[styles.profileIndicator, { backgroundColor: theme.colors.primary + '20' }]}
        >
          <MaterialCommunityIcons name="account" size={24} color={theme.colors.primary} />
        </Pressable>
      </View>

      {/* Search Input */}
      <View style={[styles.searchContainer, { backgroundColor: theme.colors.inputBg, borderColor: theme.colors.border }]}>
        <MaterialCommunityIcons name="magnify" size={22} color={theme.colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          placeholder="Search doctors by name..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={[styles.searchInput, { color: theme.colors.text }]}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <MaterialCommunityIcons name="close-circle" size={18} color={theme.colors.textSecondary} />
          </Pressable>
        )}
      </View>

      {/* Specialization Filter Pills */}
      <View style={styles.filterSection}>
        <Text style={[styles.filterTitle, { color: theme.colors.text }]}>Specializations</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.specializationsScroll}
        >
          {SPECIALIZATIONS.map((spec) => {
            const isSelected = selectedSpecialization === spec;
            return (
              <Pressable
                key={spec}
                onPress={() => setSelectedSpecialization(spec)}
                style={[
                  styles.pill,
                  { 
                    backgroundColor: isSelected ? theme.colors.primary : theme.colors.card,
                    borderColor: isSelected ? theme.colors.primary : theme.colors.border
                  }
                ]}
              >
                <Text 
                  style={[
                    styles.pillText, 
                    { 
                      color: isSelected ? theme.colors.white : theme.colors.textSecondary,
                      fontWeight: isSelected ? '700' : '500'
                    }
                  ]}
                >
                  {spec}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
        Top Specialists ({filteredDoctors.length})
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {loading && doctors.length === 0 ? (
        <Loader message="Loading medical professionals..." fullScreen />
      ) : (
        <FlatList
          data={filteredDoctors}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <DoctorCard
              doctor={item}
              onPress={() => navigation.navigate('DoctorDetails', { doctor: item })}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <EmptyState
              icon="magnify-minus"
              title="No Doctors Found"
              message={`We couldn't find any doctor matching "${searchQuery}" in ${selectedSpecialization}.`}
              buttonTitle="Reset Filters"
              onButtonPress={() => {
                setSearchQuery('');
                setSelectedSpecialization('All');
              }}
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
              colors={[theme.colors.primary]}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    paddingTop: 16,
    marginBottom: 8,
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greetingLabel: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  profileIndicator: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },
  filterSection: {
    marginBottom: 16,
  },
  filterTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  specializationsScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  pillText: {
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 12,
  }
});
export default HomeScreen;
