export enum BookingId {
  Goa = 'b-goa',
  Paris = 'b-paris',
  Jaipur = 'b-jaipur',
  Bali = 'b-bali',
  Dubai = 'b-dubai',
}

export enum HotelId {
  PalmHouse = 'palm-house',
  MarineDrive = 'marine-drive',
  Haveli = 'haveli',
  Cedar = 'cedar',
  LakePalace = 'lake-palace',
  Backwater = 'backwater',
  Indira = 'indira',
  Lumiere = 'lumiere',
  Ubud = 'ubud',
  Gion = 'gion',
  Caldera = 'caldera',
  Hudson = 'hudson',
  Marina = 'marina',
  Alfama = 'alfama',
  TableBay = 'table-bay',
  Remarkables = 'remarkables',
}

export enum Category {
  All = 'All',
  Beach = 'Beach',
  City = 'City',
  Mountain = 'Mountain',
  Luxury = 'Luxury',
  Heritage = 'Heritage',
  Resort = 'Resort',
}

export const CATEGORIES = [
  Category.All,
  Category.Beach,
  Category.City,
  Category.Mountain,
  Category.Luxury,
  Category.Heritage,
  Category.Resort,
] as const;

export enum BookingStatus {
  Upcoming = 'upcoming',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

export enum BookingTab {
  Upcoming = 'upcoming',
  Past = 'past',
}

export enum SortBy {
  Rating = 'rating',
  Price = 'price',
}

export enum Locale {
  EnUs = 'en-US',
}

export enum DateStyle {
  Short = 'short',
  Long = 'long',
  Numeric = 'numeric',
}

export enum Language {
  En = 'en',
  Hi = 'hi',
  Es = 'es',
  Fr = 'fr',
  Ja = 'ja',
}

export enum LocationError {
  Denied = 'denied',
  Failed = 'failed',
}

export enum Greeting {
  Morning = 'morning',
  Afternoon = 'afternoon',
  Evening = 'evening',
}

export enum StayList {
  Home = 'home',
  Nearby = 'nearby',
  Results = 'results',
}

export enum StayError {
  NotFound = 'not_found',
  Invalid = 'invalid',
  Unavailable = 'unavailable',
  Failed = 'failed',
}

export enum RoomestoStatus {
  Ok = 'ok',
  NoResults = 'no_results',
  DestinationNotFound = 'destination_not_found',
  InvalidRequest = 'invalid_request',
  ProviderUnavailable = 'provider_unavailable',
}

export enum MealPlan {
  RoomOnly = 'room_only',
}

export enum Currency {
  Usd = 'USD',
}

export enum DemoAccount {
  Username = 'troy',
  Password = '1234',
}

export enum DefaultCity {
  Bengaluru = 'Bengaluru',
}

export enum Amenity {
  Wifi = 'Wifi',
  Pool = 'Pool',
  Spa = 'Spa',
  Breakfast = 'Breakfast',
  Gym = 'Gym',
  Parking = 'Parking',
  AirConditioning = 'Air conditioning',
  Restaurant = 'Restaurant',
  Bar = 'Bar',
  OceanView = 'Ocean view',
  Fireplace = 'Fireplace',
  RoomService = 'Room service',
  Cafe = 'Cafe',
}

export enum A11y {
  Back = 'Back',
  Close = 'Close',
  Save = 'Save',
  Clear = 'Clear',
  OpenMenu = 'Open menu',
  Profile = 'Profile',
  Decrease = 'Decrease',
  Increase = 'Increase',
  PreviousMonth = 'Previous month',
  NextMonth = 'Next month',
  SaveStay = 'Save stay',
  RemoveSaved = 'Remove saved stay',
}

export enum Message {
  Stay = 'Stay',
  MissingStay = 'This stay is no longer in the catalog.',
  LoadStaysFailed = 'Could not load live stays.',
  StandardRoom = 'Standard room',
  RoomOnly = 'Room only.',
  NoDestination = 'No destination matched that search.',
  InvalidSearch = 'Those dates or guests cannot be searched.',
  SearchUnavailable = 'Live hotel search is unavailable right now.',
  MissingBooking = 'This booking is not on this device.',
  NoRating = '—',
  UseApp = 'useApp must be used within AppProvider',
  MealPlanPrefix = 'Meal plan: ',
  CancellationPrefix = 'Cancellation: ',
  Period = '.',
  Space = ' ',
  Underscore = '_',
}

export enum MealToken {
  Breakfast = 'breakfast',
  Board = 'board',
  Inclusive = 'inclusive',
}

export enum HttpHeader {
  Accept = 'Accept',
}

export enum RoomestoApi {
  SearchUrl = 'https://roomesto.com/ai/hotels',
  Format = 'json',
  Limit = '20',
  MinPrice = 'min_price',
  Accept = 'application/json',
  Ostrovok = 'https://cdn.ostrovok.ru/',
  Worldota = 'https://cdn.worldota.net/',
  Large = '/t/1024x768/',
  Content = '/content/',
}

export enum FallbackPhoto {
  One = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80',
  Two = 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1400&q=80',
  Three = 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1400&q=80',
  Four = 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1400&q=80',
  Five = 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=80',
  Six = 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1400&q=80',
}

export enum Tone {
  Forest = 'forest',
  Clay = 'clay',
}

export const WEEKDAY_MARKS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export enum LinkScheme {
  Mailto = 'mailto:',
  Tel = 'tel:',
}

export enum MapUrl {
  Apple = 'http://maps.apple.com/?q=',
  Geo = 'geo:0,0?q=',
  Google = 'https://www.google.com/maps/search/?api=1&query=',
}

export enum Scheme {
  Marigold = 'marigold://',
}

export enum Contact {
  Email = 'support@marigold.demo',
  Phone = '+918045550214',
  PhoneLabel = '+91 80455 50214',
}

export enum Icon {
  Add = 'add',
  Remove = 'remove',
  Search = 'search',
  Menu = 'menu',
  Star = 'star',
  Heart = 'heart',
  HeartOutline = 'heart-outline',
  Home = 'home',
  HomeOutline = 'home-outline',
  Calendar = 'calendar',
  CalendarOutline = 'calendar-outline',
  Navigate = 'navigate',
  Location = 'location',
  LocationOutline = 'location-outline',
  ChevronBack = 'chevron-back',
  ChevronForward = 'chevron-forward',
  ChevronDown = 'chevron-down',
  CloseCircle = 'close-circle',
  CheckmarkCircle = 'checkmark-circle',
  EllipseOutline = 'ellipse-outline',
  GridOutline = 'grid-outline',
  SunnyOutline = 'sunny-outline',
  BusinessOutline = 'business-outline',
  SnowOutline = 'snow-outline',
  DiamondOutline = 'diamond-outline',
  LibraryOutline = 'library-outline',
  LeafOutline = 'leaf-outline',
  WifiOutline = 'wifi-outline',
  WaterOutline = 'water-outline',
  SparklesOutline = 'sparkles-outline',
  CafeOutline = 'cafe-outline',
  BarbellOutline = 'barbell-outline',
  CarOutline = 'car-outline',
  RestaurantOutline = 'restaurant-outline',
  WineOutline = 'wine-outline',
  EyeOutline = 'eye-outline',
  FlameOutline = 'flame-outline',
  BedOutline = 'bed-outline',
  HelpCircleOutline = 'help-circle-outline',
  LanguageOutline = 'language-outline',
  GiftOutline = 'gift-outline',
  LogOutOutline = 'log-out-outline',
  LogInOutline = 'log-in-outline',
}

export enum AlertKind {
  Cancel = 'cancel',
  Destructive = 'destructive',
}

export enum Os {
  Ios = 'ios',
}

export enum KeyboardBehavior {
  Padding = 'padding',
}

export enum KeyboardTap {
  Handled = 'handled',
}

export enum Capitalize {
  None = 'none',
  Words = 'words',
}

export enum KeyboardType {
  Email = 'email-address',
  Phone = 'phone-pad',
}

export enum ReturnKey {
  Next = 'next',
  Go = 'go',
  Search = 'search',
}

export enum AutoComplete {
  Username = 'username',
  UsernameNew = 'username-new',
  Password = 'password',
  PasswordNew = 'password-new',
}

export enum ContentType {
  Username = 'username',
  Password = 'password',
  NewPassword = 'newPassword',
}

export enum ProfileField {
  Name = 'name',
  Phone = 'phone',
  Email = 'email',
  Dob = 'dob',
  City = 'city',
  Nationality = 'nationality',
}

export enum NavCopy {
  Help = 'help',
  Language = 'language',
  Referral = 'referral',
}

export enum Role {
  Button = 'button',
}

export enum StackAnimation {
  SlideFromBottom = 'slide_from_bottom',
}

export enum TabEvent {
  Press = 'tabPress',
}
