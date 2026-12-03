// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Allen Bus
 * Two bus modes for Subway Builder: Local Bus and BRT.
 *
 * Copyright (C) 2026 Allen
 * Copyright (C) 2026 Matt Lydon (Mode Manager)
 * Copyright (c) DanielD1909 (Dan Trains Abridged, MIT; see THIRD_PARTY_NOTICES.md)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 *
 * Both definitions started in Mode Manager by Matt Lydon (GPL-3.0-or-later)
 * and were adapted in Dan Trains Abridged v1.4.0 by DanielD1909 (MIT).
 * Modified by Allen in 2026; see README.md for what changed.
 *
 * Targets Subway Builder 1.7.2, written so it behaves the same on 1.8:
 *  - Only registers its own types. It does not edit the game's built-in train
 *    types or game-wide constants, so game updates can't conflict with it.
 *  - No accelerationCurve, so acceleration is flat on both versions.
 *  - Local Bus and BRT list each other in compatibleTrackTypes. 1.7.2 only uses
 *    the first entry (each bus keeps its own lanes); 1.8 lets them share lanes.
 *  - Both buses set allowHighwayAtGradeCrossing (a workaround for road-following
 *    track clipping highways), which 1.7.2 ignores.
 *
 * Road behaviour follows the stock tram and light rail: both buses street-run
 * (allowAtGradeRoadCrossing) and slow to 15.65 m/s within 150 m of a crossing
 * like stock light rail. Grade crossings cost nothing to build or maintain.
 *
 * Buses are 2-3 sections of 9.15 m (60 ft or 90 ft) at 100 riders per section.
 * The game boards each rider group (up to 200 people) whole and never splits it,
 * so any vehicle holding fewer than 200 strands the biggest groups.
 *
 * TODO (open question, revisit later): do elevationMultipliers affect build
 * cost on 1.7.2? The 1.7.2 code says no (getElevationMultiplier ignores the
 * train type; 1.8's changelog says they "now apply"), but in-game experience
 * suggested they do. Test: set BRT AT_GRADE to 20 on 1.7.2 and compare the
 * cost preview. If they don't apply on 1.7.2, consider AT_GRADE: 0.35 (the
 * game-wide default) so street-level prices match on both versions.
 */
(function () {
	const TAG = "[AllenBus]";
	const api = window.SubwayBuilderAPI;
	if (!api) {
		console.error(`${TAG} SubwayBuilderAPI not found.`);
		return;
	}

	api.hooks.onMapReady(() => {
		api.trains.registerTrainType({
			id: "allen-local-bus", // internal id only; players see the name below
			name: "Local Bus",
			description: "Standard city bus for frequent neighborhood service",
			stats: {
				maxSpeed: 29.1, // 65 mph: California freeway limit for a non-towing bus (was 25)
				maxAcceleration: 1.3,
				maxDeceleration: 1.4,
				maxLateralAcceleration: 1.5,
				maxSlopePercentage: 8,
				minTurnRadius: 8,
				parallelTrackSpacing: 3,
				trackClearance: 2,
				minStationTurnRadius: 20,
				minStationLength: 22.3, // m (73 ft): the shortest bus (2 sections = 60 ft / 18.3 m) + 4 m game buffer
				maxStationLength: 40.6, // m (133 ft): a 120 ft (36.58 m) bus + 4 m buffer; room beyond the 90 ft max for future buses
				maxSpeedLocalStation: 29.1, // no slowdown passing stations it skips (same as top speed)
				minCars: 2, // 60 ft articulated is the smallest bus
				maxCars: 3, // 3 sections = 90 ft bi-articulated bus (pick per route)
				defaultCars: 2, // 1.8+: new routes start articulated (1.7.2 ignores)
				carsPerCarSet: 1,
				capacityPerCar: 100, // 200 per 60 ft bus, 300 per 90 ft. Rider groups (up to 200) only board if the whole group fits
				seatsPerCar: 28,    // 1.8+: 56 seats per articulated bus
				doorsPerCarPerSide: 1.5, // 1.8+: 3 doors per side on the articulated bus
				carLength: 9.15, // half of a 60 ft (18.3 m) articulated bus
				trainWidth: 2.6,
				carCost: 500000, // $1.0M per articulated bus; between game tram and LRT pricing, near real diesel 60 ft
				baseTrackCost: 1000, // painted lanes on existing roads
				baseStationCost: 2000000,
				scissorsCrossoverCost: 500000,
				trainOperationalCostPerHour: 60,
				carOperationalCostPerHour: 30, // $120/hr for a 60 ft bus, $150/hr for 90 ft
				trackMaintenanceCostPerMeter: 100,
				stationMaintenanceCostPerYear: 5000,
				stopTimeSeconds: 20,
				turnaroundTimeSeconds: 60, // like stock tram (game default is 120)
				tphLimit: 120,
				crossoverSpeed: 6.7, // m/s (~15 mph) — scissors-crossover speed cap
			},
			elevationMultipliers: {
				DEEP_BORE: 4.5,
				STANDARD_TUNNEL: 2,
				CUT_AND_COVER: 60, // 1.8+: x5 vs BRT so bus tunnels cost the same per meter ($60k/m)
				AT_GRADE: 1,
				ELEVATED: 40, // 1.8+: same viaduct price as BRT ($40k/m)
				TRENCHED: 2.5, // 1.8+: same as BRT ($2.5k/m)
				RAMP: 2.5 // 1.8+: same as BRT ($2.5k/m)
			},
			compatibleTrackTypes: ["allen-local-bus", "allen-brt"],
			appearance: { color: "#6b7280" },
			portalCost: 10000000, // surcharge per at-grade ↔ cut-and-cover portal
			rampCost: 5000000,    // surcharge per at-grade ↔ elevated ramp
			allowAtGradeRoadCrossing: true, // street running: snaps to non-highway roads, speed capped at the road limit (like stock tram)
			allowGradeCrossing: true,
			allowHighwayAtGradeCrossing: true, // 1.8+: may cross highways at grade (1.7.2 ignores this and keeps highways blocked)
			gradeCrossingBaseCost: 0,         // multiplied by road class, lane count, angle
			gradeCrossingMaintenancePerYear: 0, // real-world yearly $; scaled internally by TIME_FARE_MULTIPLIER and charged per in-game day
			gradeCrossingTphLimit: {                // combined-direction TPH cap, one per road class
				highway: 120,                      // workaround for in-game road-following clipping at grade crossings
				major: 120,
				medium: 120,
				minor: 120,
			},
			gradeCrossingSpeedLimit: { major: 15.65, medium: 15.65, minor: 15.65 }, // 35 mph through crossings, like stock light rail
			gradeCrossingSpeedLimitApproachDistance: 150, // meters each side, like stock light rail
			maxOverpassSpan: 150
		})

		api.trains.registerTrainType({
			id: "allen-brt", // internal id only; players see the name below
			name: "BRT",
			description: "High-capacity bus for dedicated rapid transit corridors",
			stats: {
				maxSpeed: 29.1, // 65 mph: California freeway limit for a non-towing bus (was 25)
				maxAcceleration: 1.3,
				maxDeceleration: 1.4,
				maxLateralAcceleration: 1.5,
				maxSlopePercentage: 8,
				minTurnRadius: 8,
				parallelTrackSpacing: 3,
				trackClearance: 2,
				minStationTurnRadius: 20,
				minStationLength: 22.3, // m (73 ft): the shortest bus (2 sections = 60 ft / 18.3 m) + 4 m game buffer
				maxStationLength: 40.6, // m (133 ft): a 120 ft (36.58 m) bus + 4 m buffer; room beyond the 90 ft max for future buses
				maxSpeedLocalStation: 29.1, // no slowdown passing stations it skips (same as top speed)
				minCars: 2, // 60 ft articulated is the smallest bus
				maxCars: 3, // 3 sections = 90 ft bi-articulated bus (pick per route)
				defaultCars: 2, // 1.8+: new routes start articulated (1.7.2 ignores)
				carsPerCarSet: 1,
				capacityPerCar: 100, // 200 per 60 ft bus, 300 per 90 ft. Rider groups (up to 200) only board if the whole group fits
				seatsPerCar: 28,    // 1.8+: 56 seats per articulated bus
				doorsPerCarPerSide: 1.5, // 1.8+: 3 doors per side on the articulated bus
				carLength: 9.15, // half of a 60 ft (18.3 m) articulated bus
				trainWidth: 2.6,
				carCost: 500000, // $1.0M per articulated bus; between game tram and LRT pricing, near real diesel 60 ft
				baseTrackCost: 5000,
				baseStationCost: 2000000,
				scissorsCrossoverCost: 500000,
				trainOperationalCostPerHour: 60,
				carOperationalCostPerHour: 30, // $120/hr for a 60 ft bus, $150/hr for 90 ft
				trackMaintenanceCostPerMeter: 100,
				stationMaintenanceCostPerYear: 5000,
				stopTimeSeconds: 20,
				turnaroundTimeSeconds: 60, // like stock tram (game default is 120)
				tphLimit: 120,
				crossoverSpeed: 6.7, // m/s (~15 mph) — scissors-crossover speed cap
			},
			elevationMultipliers: {
				DEEP_BORE: 4.5,
				STANDARD_TUNNEL: 2,
				CUT_AND_COVER: 12,
				AT_GRADE: 1,
				ELEVATED: 8,
				TRENCHED: 0.5,
				RAMP: 0.5
			},
			compatibleTrackTypes: ["allen-brt", "allen-local-bus"],
			appearance: { color: "#ef4444" },
			portalCost: 10000000, // surcharge per at-grade ↔ cut-and-cover portal
			rampCost: 5000000,    // surcharge per at-grade ↔ elevated ramp
			allowAtGradeRoadCrossing: true, // street running: snaps to non-highway roads, speed capped at the road limit (like stock tram)
			allowGradeCrossing: true,
			allowHighwayAtGradeCrossing: true, // 1.8+: may cross highways at grade (1.7.2 ignores this and keeps highways blocked)
			gradeCrossingBaseCost: 0,         // multiplied by road class, lane count, angle
			gradeCrossingMaintenancePerYear: 0, // real-world yearly $; scaled internally by TIME_FARE_MULTIPLIER and charged per in-game day
			gradeCrossingTphLimit: {                // combined-direction TPH cap, one per road class
				highway: 120,                      // workaround for in-game road-following clipping at grade crossings
				major: 120,
				medium: 120,
				minor: 120,
			},
			gradeCrossingSpeedLimit: { major: 15.65, medium: 15.65, minor: 15.65 }, // 35 mph through crossings, like stock light rail
			gradeCrossingSpeedLimitApproachDistance: 150, // meters each side, like stock light rail
			maxOverpassSpan: 150
		})
	});
})();
