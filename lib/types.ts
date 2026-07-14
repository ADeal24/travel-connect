export type City = {
  id: string;
  name: string;
  country: string;
  display_name: string;
  lat: number;
  lng: number;
  osm_id: string;
};

export type Profile = {
  id: string;
  username: string;
  avatar_url: string | null;
  current_city_id: string | null;
  visible_on_map: boolean;
  updated_at: string;
  city?: City | null;
};

export type CityMessage = {
  id: string;
  city_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profile?: Pick<Profile, 'username' | 'avatar_url'>;
};

export type Event = {
  id: string;
  city_id: string;
  creator_id: string;
  title: string;
  description: string;
  location_name: string;
  lat: number;
  lng: number;
  starts_at: string;
  created_at: string;
  creator?: Pick<Profile, 'username' | 'avatar_url'>;
  participant_count?: number;
  is_joined?: boolean;
};

export type NominatimResult = {
  place_id: number;
  osm_id: number;
  osm_type: string;
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    country?: string;
  };
};

export type MapUser = {
  id: string;
  username: string;
  lat: number;
  lng: number;
};
