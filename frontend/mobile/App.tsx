import { GUJARAT_CITIES, formatINR } from '@sahyatra/utils';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.brand}>Sahyatra</Text>
          <Text style={styles.subtitle}>Gujarat &amp; Mumbai Intercity Carpooling</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your journey. Shared.</Text>
          <Text style={styles.cardBody}>
            Find verified drivers across {GUJARAT_CITIES.join(', ')}.
          </Text>
          <TouchableOpacity style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Search rides</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Popular Route</Text>
          <View style={styles.row}>
            <Text style={styles.routeTitle}>Ahmedabad → Mumbai</Text>
            <Text style={styles.price}>{formatINR(650)}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAF7' },
  content: { padding: 16, gap: 16 },
  header: { paddingVertical: 12 },
  brand: { fontSize: 24, fontWeight: '700', color: '#172B3A' },
  subtitle: { fontSize: 13, color: '#3F4942', marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E4DE',
    gap: 10,
  },
  cardTitle: { fontSize: 22, fontWeight: '700', color: '#172B3A' },
  cardBody: { fontSize: 14, color: '#3F4942' },
  primaryBtn: {
    backgroundColor: '#146B45',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#576159' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  routeTitle: { fontSize: 16, fontWeight: '600', color: '#172B3A' },
  price: { fontSize: 18, fontWeight: '700', color: '#146B45' },
});
