import {
  Feature,
  FeatureCollection,
  LineString,
  MultiLineString,
  MultiPolygon,
  Point,
  Polygon,
} from "geojson";
import { point } from "@turf/helpers";

/**
 * Takes a {@link LineString|linestring}, {@link MultiLineString|multi-linestring},
 * {@link MultiPolygon|multi-polygon} or {@link Polygon|polygon} and
 * returns {@link Point|points} at all self-intersections.
 *
 * @function
 * @param {Feature<LineString|MultiLineString|MultiPolygon|Polygon>} featureIn input feature
 * @returns {FeatureCollection<Point>} self-intersections
 * @example
 * var poly = turf.polygon([[
 *   [-12.034835, 8.901183],
 *   [-12.060413, 8.899826],
 *   [-12.03638, 8.873199],
 *   [-12.059383, 8.871418],
 *   [-12.034835, 8.901183]
 * ]]);
 *
 * var kinks = turf.kinks(poly);
 *
 * //addToMap
 * var addToMap = [poly, kinks]
 */
function kinks<T extends LineString | MultiLineString | Polygon | MultiPolygon>(
  featureIn: Feature<T> | T
): FeatureCollection<Point> {
  let coordinates: any;
  let feature: any;
  const results: FeatureCollection<Point> = {
    type: "FeatureCollection",
    features: [],
  };
  if (featureIn.type === "Feature") {
    feature = featureIn.geometry;
  } else {
    feature = featureIn;
  }
  if (feature.type === "LineString") {
    coordinates = [feature.coordinates];
  } else if (feature.type === "MultiLineString") {
    coordinates = feature.coordinates;
  } else if (feature.type === "MultiPolygon") {
    coordinates = [].concat(...feature.coordinates);
  } else if (feature.type === "Polygon") {
    coordinates = feature.coordinates;
  } else {
    throw new Error(
      "Input must be a LineString, MultiLineString, " +
        "Polygon, or MultiPolygon Feature or Geometry"
    );
  }
  coordinates.forEach((line1: any) => {
    coordinates.forEach((line2: any) => {
      for (let i = 0; i < line1.length - 1; i++) {
        // start iteration at i, intersections for k < i have already
        // been checked in previous outer loop iterations
        for (let k = i; k < line2.length - 1; k++) {
          if (line1 === line2) {
            // segments are adjacent and always share a vertex, not a kink
            if (Math.abs(i - k) === 1) {
              continue;
            }
            // first and last segment in a closed lineString or ring always share a vertex, not a kink
            if (
              // segments are first and last segment of lineString
              i === 0 &&
              k === line1.length - 2 &&
              // lineString is closed
              line1[i][0] === line1[line1.length - 1][0] &&
              line1[i][1] === line1[line1.length - 1][1]
            ) {
              continue;
            }
          }

          const intersection: any = lineIntersects(
            line1[i][0],
            line1[i][1],
            line1[i + 1][0],
            line1[i + 1][1],
            line2[k][0],
            line2[k][1],
            line2[k + 1][0],
            line2[k + 1][1]
          );
          if (intersection) {
            results.features.push(point([intersection[0], intersection[1]]));
          }
        }
      }
    });
  });
  return results;
}

// modified from http://jsfiddle.net/justin_c_rounds/Gd2S2/light/
/**
 * @ensures implies((line2EndY - line2StartY) * (line1EndX - line1StartX) - (line2EndX - line2StartX) * (line1EndY - line1StartY) === 0, result === null)
 */
function lineIntersects(
  line1StartX: number,
  line1StartY: number,
  line1EndX: number,
  line1EndY: number,
  line2StartX: number,
  line2StartY: number,
  line2EndX: number,
  line2EndY: number
): [number, number] | null {
  // if the lines intersect, the result contains the x and y of the
  // intersection, otherwise it is null
  const denominator =
    (line2EndY - line2StartY) * (line1EndX - line1StartX) -
    (line2EndX - line2StartX) * (line1EndY - line1StartY);
  if (denominator === 0) {
    return null;
  }
  const dy = line1StartY - line2StartY;
  const dx = line1StartX - line2StartX;
  const numerator1 =
    (line2EndX - line2StartX) * dy - (line2EndY - line2StartY) * dx;
  const numerator2 =
    (line1EndX - line1StartX) * dy - (line1EndY - line1StartY) * dx;
  const a = numerator1 / denominator;
  const b = numerator2 / denominator;

  // if line1 and line2 are segments, they intersect if the point where the
  // infinite lines intersect is on both of them
  if (a >= 0 && a <= 1 && b >= 0 && b <= 1) {
    return [
      line1StartX + a * (line1EndX - line1StartX),
      line1StartY + a * (line1EndY - line1StartY),
    ];
  }
  return null;
}

export { kinks };
export default kinks;
