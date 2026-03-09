import { haversineDistance } from "./haversine";

interface Point {
  lat: number;
  lng: number;
}

interface Cluster {
  centroid: Point;
  points: Point[];
  pointCount: number;
}

export function dbscan(
  points: Point[],
  epsilonMeters: number = 75,
  minPoints: number = 3
): Cluster[] {
  const n = points.length;
  const labels = new Array<number>(n).fill(-1); // -1 = unvisited
  const NOISE = -2;
  let clusterId = 0;

  function regionQuery(pointIdx: number): number[] {
    const neighbors: number[] = [];
    for (let i = 0; i < n; i++) {
      if (i === pointIdx) continue;
      const dist = haversineDistance(
        points[pointIdx].lat,
        points[pointIdx].lng,
        points[i].lat,
        points[i].lng
      );
      if (dist <= epsilonMeters) {
        neighbors.push(i);
      }
    }
    return neighbors;
  }

  for (let i = 0; i < n; i++) {
    if (labels[i] !== -1) continue;

    const neighbors = regionQuery(i);
    if (neighbors.length < minPoints - 1) {
      labels[i] = NOISE;
      continue;
    }

    labels[i] = clusterId;
    const seeds = [...neighbors];
    let j = 0;

    while (j < seeds.length) {
      const q = seeds[j];
      if (labels[q] === NOISE) {
        labels[q] = clusterId;
      }
      if (labels[q] !== -1) {
        j++;
        continue;
      }

      labels[q] = clusterId;
      const qNeighbors = regionQuery(q);
      if (qNeighbors.length >= minPoints - 1) {
        for (const nb of qNeighbors) {
          if (!seeds.includes(nb)) {
            seeds.push(nb);
          }
        }
      }
      j++;
    }

    clusterId++;
  }

  // Build clusters from labels
  const clusterMap = new Map<number, Point[]>();
  for (let i = 0; i < n; i++) {
    if (labels[i] >= 0) {
      if (!clusterMap.has(labels[i])) {
        clusterMap.set(labels[i], []);
      }
      clusterMap.get(labels[i])!.push(points[i]);
    }
  }

  const clusters: Cluster[] = [];
  for (const [, clusterPoints] of clusterMap) {
    const centroid = {
      lat: clusterPoints.reduce((sum, p) => sum + p.lat, 0) / clusterPoints.length,
      lng: clusterPoints.reduce((sum, p) => sum + p.lng, 0) / clusterPoints.length,
    };
    clusters.push({
      centroid,
      points: clusterPoints,
      pointCount: clusterPoints.length,
    });
  }

  return clusters.sort((a, b) => b.pointCount - a.pointCount);
}
