import { tool } from "ai";
import { z } from "zod";

export const weatherTool = tool({
  description:
    "Get weather forecast data for a location. Use this when the user asks about weather, temperature, rain, wind, or forecasts for any location.",
  parameters: z.object({
    latitude: z.number().describe("Latitude of the location"),
    longitude: z.number().describe("Longitude of the location"),
    forecast_days: z.number().min(1).max(7).default(3).describe("Number of days to forecast (1-7). Defaults to 3."),
    daily: z.array(z.string()).optional().describe("Optional list of weather variables to fetch (e.g., temperature_2m_max, precipitation_sum, wind_speed_10m_max)."),
  }),
  execute: async ({ latitude, longitude, forecast_days, daily }) => {
    try {
      // 1. Define default variables if the LLM didn't request specific ones
      const dailyVariables = daily || [
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_sum",
        "wind_speed_10m_max",
        "weather_code"
      ];

      // 2. Build the API URL
      const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        daily: dailyVariables.join(","),
        timezone: "auto", // Automatically detects local time
        forecast_days: forecast_days.toString(),
      });

      const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;

      // 3. Fetch data from Open-Meteo
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Weather API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      // 4. Return the relevant data
      // We return 'daily_units' so the LLM knows if it's C or F, mm or inch
      return {
        location: { lat: latitude, lng: longitude },
        timezone: data.timezone,
        daily_units: data.daily_units,
        forecast: data.daily,
      };
      
    } catch (error) {
      console.error("Weather Tool Error:", error);
      return {
        error: "Failed to fetch weather data.",
        details: error instanceof Error ? error.message : "Unknown error",
      };
    }
  },
});