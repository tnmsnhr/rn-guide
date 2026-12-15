import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { LocationError } from '../constants/enums';

type NominatimResponse = {
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    state?: string;
  };
};

export async function detectCity(): Promise<string> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== 'granted') {
    throw new Error(LocationError.Denied);
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  const { latitude, longitude } = position.coords;

  if (Platform.OS === 'web') {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
      { headers: { Accept: 'application/json' } },
    );
    if (!response.ok) throw new Error(LocationError.Failed);
    const data = (await response.json()) as NominatimResponse;
    const city =
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.municipality ||
      data.address?.state;
    if (!city) throw new Error(LocationError.Failed);
    return city;
  }

  const places = await Location.reverseGeocodeAsync({ latitude, longitude });
  const place = places[0];
  const city = place?.city || place?.district || place?.subregion || place?.region;
  if (!city) throw new Error(LocationError.Failed);
  return city;
}
