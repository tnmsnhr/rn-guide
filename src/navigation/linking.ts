import { LinkingOptions } from "@react-navigation/native";
import { RootStackParamList } from "./types";

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ["marigold://"],
  config: {
    initialRouteName: "Main",
    screens: {
      Main: {
        screens: {
          Tabs: {
            screens: {
              Home: "home",
              Bookings: "bookings",
              Saved: "saved",
            },
          },
        },
      },
      Search: "search",
      Results: "results",
      HotelDetails: "hotel/:hotelId",
      BookingDetails: "booking/:bookingId",
      Profile: "profile",
      Help: "help",
      Language: "language",
      Referral: "referral",
    },
  },
};
