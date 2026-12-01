import path from 'node:path';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

export type Bounds = { x: number; y: number; w: number; h: number };
export type NormalizedBounds = { measured: true; x: number; y: number; width: number; height: number };
export type KundliReferenceMeasurement = {
  chartId: string; filename: string; sourceHash: string;
  dimensions: { width: number; height: number };
  chartFrame: Bounds; tableBounds: Bounds;
  normalized: { chartFrame: NormalizedBounds; tableBounds: NormalizedBounds };
  viewBox: { x: number; y: number; width: number; height: number }; aspectRatio: number;
  outerFrameBounds: NormalizedBounds; innerFrameBounds: NormalizedBounds;
  frameSegments: readonly { from: { x: number; y: number }; to: { x: number; y: number } }[];
  houses: readonly unknown[]; lineSegments: readonly { from: { x: number; y: number }; to: { x: number; y: number } }[];
  signAnchors: readonly unknown[]; lagnaAnchor: unknown; placementRegions: readonly unknown[];
  typography: { titleToBody: number; labelToBody: number; lineHeight: number };
  tableColumns: readonly { id: string; widthRatio: number }[];
  groupingPolicy: 'inline-degree' | 'vertical-diamond-house';
};

export type KundliReferenceAssignment = Readonly<{ filename: string; sourceHash: string; dimensions: Readonly<{ width: 896; height: 1200 }> }>;

export const KUNDLI_REFERENCE_ASSIGNMENTS = {
  chandra: { filename: 'image_257616ca.jpg', sourceHash: '4159294B8C1AE04DAA4F10895F4935894F426901AD62F4165199593C4EA456E6', dimensions: { width: 896, height: 1200 } },
  surya: { filename: 'image_43bbe702.jpg', sourceHash: 'AEA94A71847027561BB42D59D2DD7F150DF2F26AB7287E7E05BCF3715BEBB882', dimensions: { width: 896, height: 1200 } },
  d40: { filename: 'image_60d407f3.jpg', sourceHash: '30ADFAB8812C18253CE20CBE3FBA33420F5AED0BBCCE2E0FBAC6402F9BB255E0', dimensions: { width: 896, height: 1200 } },
  d10: { filename: 'image_64a9a851.jpg', sourceHash: 'E3B24F22A5CE42852FBD6C8BFF6D3053BC423DD2EDBD5345ECC2C553DAD53930', dimensions: { width: 896, height: 1200 } },
  d3: { filename: 'image_768e0c94.jpg', sourceHash: 'B688D8D44D37035746137D88508D7C0770FBC394FB0C26BF04892DCF9B7C41F0', dimensions: { width: 896, height: 1200 } },
  d24: { filename: 'image_9b8bedb5.jpg', sourceHash: '4CF0BFADCCE5142D2272CE93E1A0F6E80571AA669859A3EA39CE927DF2F6E0B3', dimensions: { width: 896, height: 1200 } },
  d16: { filename: 'image_aa4569be.jpg', sourceHash: 'E215E6CADFAFB240BCFFE2377F2E6B24AD6596EA756F501BDA67E8713D80403D', dimensions: { width: 896, height: 1200 } },
  d7: { filename: 'image_aa4c2eb8.jpg', sourceHash: '6273651086FAD0D6D1F33FF1360781513A784C67CDECDE94ECE34AE319C4B810', dimensions: { width: 896, height: 1200 } },
  d60: { filename: 'image_ae45c57e.jpg', sourceHash: '9CDF1D016D8125B628940F6F85703FD3751BB3D8CA9252E377433ECACD510713', dimensions: { width: 896, height: 1200 } },
  d2: { filename: 'image_b246e082.jpg', sourceHash: '7B204AAA9C2BB76834214CCC73FED10E759EBB038BA914337440619FC022A73B', dimensions: { width: 896, height: 1200 } },
  d12: { filename: 'image_bc56c759.jpg', sourceHash: '4F151661770AF8AF098619D06CB3B43C1EA71148A59159D544D260446F9455C3', dimensions: { width: 896, height: 1200 } },
  d45: { filename: 'image_bd13f585.jpg', sourceHash: '40A3957594274CCC9182F8CA9ABEE12A1D09FF5238E8E4E708508DA7761D5ED6', dimensions: { width: 896, height: 1200 } },
  d20: { filename: 'image_bdc6b9d0.jpg', sourceHash: '6ACB2FDF2A850753B473227583330F0FC125BF7AC1A94784F7E706C1AAD62588', dimensions: { width: 896, height: 1200 } },
  d27: { filename: 'image_c0e37576.jpg', sourceHash: '5F197CCB7741DE501E8F2128CE0068AA7556DAA98F2B51D936739825D81A63D3', dimensions: { width: 896, height: 1200 } },
  d30: { filename: 'image_e9be692c.jpg', sourceHash: '105AB4D76AB4517E3DF384913445E5EF09D3FA5D404A78BF4138FDFC909B7DC8', dimensions: { width: 896, height: 1200 } }
} as const satisfies Readonly<Record<string, KundliReferenceAssignment>>;

export const KUNDLI_REFERENCE_MEASUREMENTS =
[
  {
    "chartId": "chandra",
    "filename": "image_257616ca.jpg",
    "sourceHash": "4159294B8C1AE04DAA4F10895F4935894F426901AD62F4165199593C4EA456E6",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "chandra-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "chandra-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "chandra-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "chandra-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "chandra-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "chandra-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "chandra-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "chandra-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "chandra-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "chandra-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "chandra-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "chandra-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "chandra-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "chandra-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "chandra-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "chandra-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "chandra-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "chandra-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "chandra-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "chandra-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "chandra-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "chandra-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "chandra-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "chandra-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "chandra-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "chandra-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "chandra-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "surya",
    "filename": "image_43bbe702.jpg",
    "sourceHash": "AEA94A71847027561BB42D59D2DD7F150DF2F26AB7287E7E05BCF3715BEBB882",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "surya-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "surya-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "surya-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "surya-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "surya-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "surya-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "surya-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "surya-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "surya-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "surya-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "surya-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "surya-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "surya-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "surya-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "surya-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "surya-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "surya-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "surya-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "surya-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "surya-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "surya-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "surya-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "surya-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "surya-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "surya-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "surya-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "surya-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d2",
    "filename": "image_b246e082.jpg",
    "sourceHash": "7B204AAA9C2BB76834214CCC73FED10E759EBB038BA914337440619FC022A73B",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d2-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d2-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d2-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d2-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d2-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d2-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d2-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d2-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d2-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d2-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d2-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d2-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d2-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d2-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d2-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d2-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d2-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d2-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d2-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d2-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d2-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d2-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d2-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d2-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d2-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d2-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d2-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "vertical-diamond-house"
  },
  {
    "chartId": "d3",
    "filename": "image_768e0c94.jpg",
    "sourceHash": "B688D8D44D37035746137D88508D7C0770FBC394FB0C26BF04892DCF9B7C41F0",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d3-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d3-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d3-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d3-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d3-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d3-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d3-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d3-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d3-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d3-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d3-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d3-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d3-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d3-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d3-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d3-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d3-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d3-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d3-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d3-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d3-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d3-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d3-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d3-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d3-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d3-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d3-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d7",
    "filename": "image_aa4c2eb8.jpg",
    "sourceHash": "6273651086FAD0D6D1F33FF1360781513A784C67CDECDE94ECE34AE319C4B810",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d7-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d7-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d7-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d7-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d7-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d7-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d7-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d7-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d7-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d7-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d7-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d7-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d7-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d7-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d7-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d7-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d7-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d7-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d7-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d7-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d7-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d7-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d7-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d7-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d7-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d7-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d7-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "vertical-diamond-house"
  },
  {
    "chartId": "d10",
    "filename": "image_64a9a851.jpg",
    "sourceHash": "E3B24F22A5CE42852FBD6C8BFF6D3053BC423DD2EDBD5345ECC2C553DAD53930",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d10-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d10-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d10-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d10-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d10-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d10-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d10-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d10-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d10-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d10-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d10-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d10-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d10-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d10-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d10-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d10-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d10-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d10-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d10-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d10-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d10-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d10-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d10-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d10-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d10-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d10-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d10-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d12",
    "filename": "image_bc56c759.jpg",
    "sourceHash": "4F151661770AF8AF098619D06CB3B43C1EA71148A59159D544D260446F9455C3",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d12-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d12-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d12-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d12-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d12-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d12-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d12-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d12-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d12-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d12-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d12-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d12-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d12-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d12-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d12-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d12-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d12-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d12-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d12-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d12-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d12-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d12-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d12-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d12-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d12-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d12-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d12-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d16",
    "filename": "image_aa4569be.jpg",
    "sourceHash": "E215E6CADFAFB240BCFFE2377F2E6B24AD6596EA756F501BDA67E8713D80403D",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d16-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d16-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d16-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d16-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d16-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d16-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d16-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d16-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d16-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d16-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d16-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d16-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d16-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d16-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d16-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d16-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d16-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d16-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d16-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d16-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d16-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d16-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d16-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d16-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d16-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d16-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d16-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d20",
    "filename": "image_bdc6b9d0.jpg",
    "sourceHash": "6ACB2FDF2A850753B473227583330F0FC125BF7AC1A94784F7E706C1AAD62588",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d20-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d20-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d20-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d20-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d20-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d20-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d20-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d20-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d20-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d20-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d20-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d20-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d20-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d20-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d20-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d20-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d20-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d20-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d20-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d20-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d20-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d20-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d20-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d20-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d20-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d20-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d20-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d24",
    "filename": "image_9b8bedb5.jpg",
    "sourceHash": "4CF0BFADCCE5142D2272CE93E1A0F6E80571AA669859A3EA39CE927DF2F6E0B3",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d24-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d24-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d24-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d24-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d24-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d24-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d24-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d24-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d24-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d24-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d24-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d24-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d24-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d24-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d24-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d24-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d24-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d24-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d24-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d24-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d24-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d24-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d24-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d24-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d24-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d24-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d24-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "vertical-diamond-house"
  },
  {
    "chartId": "d27",
    "filename": "image_c0e37576.jpg",
    "sourceHash": "5F197CCB7741DE501E8F2128CE0068AA7556DAA98F2B51D936739825D81A63D3",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d27-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d27-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d27-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d27-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d27-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d27-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d27-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d27-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d27-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d27-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d27-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d27-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d27-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d27-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d27-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d27-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d27-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d27-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d27-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d27-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d27-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d27-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d27-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d27-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d27-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d27-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d27-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d30",
    "filename": "image_e9be692c.jpg",
    "sourceHash": "105AB4D76AB4517E3DF384913445E5EF09D3FA5D404A78BF4138FDFC909B7DC8",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d30-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d30-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d30-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d30-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d30-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d30-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d30-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d30-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d30-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d30-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d30-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d30-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d30-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d30-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d30-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d30-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d30-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d30-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d30-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d30-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d30-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d30-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d30-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d30-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d30-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d30-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d30-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d40",
    "filename": "image_60d407f3.jpg",
    "sourceHash": "30ADFAB8812C18253CE20CBE3FBA33420F5AED0BBCCE2E0FBAC6402F9BB255E0",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d40-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d40-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d40-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d40-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d40-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d40-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d40-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d40-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d40-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d40-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d40-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d40-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d40-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d40-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d40-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d40-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d40-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d40-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d40-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d40-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d40-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d40-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d40-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d40-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d40-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d40-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d40-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "vertical-diamond-house"
  },
  {
    "chartId": "d45",
    "filename": "image_bd13f585.jpg",
    "sourceHash": "40A3957594274CCC9182F8CA9ABEE12A1D09FF5238E8E4E708508DA7761D5ED6",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d45-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d45-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d45-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d45-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d45-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d45-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d45-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d45-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d45-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d45-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d45-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d45-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d45-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d45-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d45-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d45-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d45-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d45-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d45-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d45-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d45-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d45-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d45-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d45-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d45-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d45-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d45-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "reference",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "inline-degree"
  },
  {
    "chartId": "d60",
    "filename": "image_ae45c57e.jpg",
    "sourceHash": "9CDF1D016D8125B628940F6F85703FD3751BB3D8CA9252E377433ECACD510713",
    "dimensions": {
      "width": 896,
      "height": 1200
    },
    "chartFrame": {
      "x": 168,
      "y": 386,
      "w": 560,
      "h": 461
    },
    "tableBounds": {
      "x": 106,
      "y": 875,
      "w": 684,
      "h": 164
    },
    "normalized": {
      "chartFrame": {
        "measured": true,
        "x": 0.1875,
        "y": 0.32166666666666666,
        "width": 0.625,
        "height": 0.38416666666666666
      },
      "tableBounds": {
        "measured": true,
        "x": 0.11830357142857142,
        "y": 0.7291666666666666,
        "width": 0.7633928571428571,
        "height": 0.13666666666666666
      }
    },
    "viewBox": {
      "x": 0,
      "y": 0,
      "width": 896,
      "height": 1200
    },
    "aspectRatio": 0.7466666666666667,
    "outerFrameBounds": {
      "measured": true,
      "x": 0.1875,
      "y": 0.32166666666666666,
      "width": 0.625,
      "height": 0.38416666666666666
    },
    "innerFrameBounds": {
      "measured": true,
      "x": 0.19419642857142858,
      "y": 0.32666666666666666,
      "width": 0.6116071428571429,
      "height": 0.37416666666666665
    },
    "frameSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.32666666666666666
        },
        "to": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.8058035714285714,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        }
      },
      {
        "from": {
          "x": 0.19419642857142858,
          "y": 0.7008333333333333
        },
        "to": {
          "x": 0.19419642857142858,
          "y": 0.32666666666666666
        }
      }
    ],
    "houses": [
      {
        "id": "d60-house-1",
        "points": [
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d60-house-2",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d60-house-3",
        "points": [
          {
            "x": 0.1875,
            "y": 0.32166666666666666
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d60-house-4",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d60-house-5",
        "points": [
          {
            "x": 0.1875,
            "y": 0.5133333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d60-house-6",
        "points": [
          {
            "x": 0.1875,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d60-house-7",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.34375,
            "y": 0.6091666666666666
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d60-house-8",
        "points": [
          {
            "x": 0.5,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      },
      {
        "id": "d60-house-9",
        "points": [
          {
            "x": 0.8125,
            "y": 0.7058333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d60-house-10",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.6091666666666666
          },
          {
            "x": 0.5,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        }
      },
      {
        "id": "d60-house-11",
        "points": [
          {
            "x": 0.8125,
            "y": 0.5133333333333333
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        }
      },
      {
        "id": "d60-house-12",
        "points": [
          {
            "x": 0.8125,
            "y": 0.32166666666666666
          },
          {
            "x": 0.65625,
            "y": 0.4175
          },
          {
            "x": 0.5,
            "y": 0.32166666666666666
          }
        ],
        "labelBounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        }
      }
    ],
    "lineSegments": [
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.8125,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.7058333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.1875,
          "y": 0.32166666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.5133333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.8125,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.1875,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.5,
          "y": 0.5133333333333333
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.34375,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.32166666666666666
        },
        "to": {
          "x": 0.65625,
          "y": 0.4175
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.34375,
          "y": 0.6091666666666666
        }
      },
      {
        "from": {
          "x": 0.5,
          "y": 0.7058333333333333
        },
        "to": {
          "x": 0.65625,
          "y": 0.6091666666666666
        }
      }
    ],
    "signAnchors": [
      {
        "id": "d60-sign-1",
        "house": 1,
        "point": {
          "x": 0.5,
          "y": 0.3525
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.3408333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d60-sign-2",
        "house": 2,
        "point": {
          "x": 0.6875,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d60-sign-3",
        "house": 3,
        "point": {
          "x": 0.6875,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d60-sign-4",
        "house": 4,
        "point": {
          "x": 0.6875,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.671875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d60-sign-5",
        "house": 5,
        "point": {
          "x": 0.5,
          "y": 0.675
        },
        "labelBounds": {
          "measured": true,
          "x": 0.484375,
          "y": 0.6641666666666667,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d60-sign-6",
        "house": 6,
        "point": {
          "x": 0.3125,
          "y": 0.6291666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.6141666666666666,
          "width": 0.03125,
          "height": 0.0125
        }
      },
      {
        "id": "d60-sign-7",
        "house": 7,
        "point": {
          "x": 0.3125,
          "y": 0.5133333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.49583333333333335,
          "width": 0.03125,
          "height": 0.015
        }
      },
      {
        "id": "d60-sign-8",
        "house": 8,
        "point": {
          "x": 0.3125,
          "y": 0.3983333333333333
        },
        "labelBounds": {
          "measured": true,
          "x": 0.296875,
          "y": 0.37833333333333335,
          "width": 0.03125,
          "height": 0.02
        }
      },
      {
        "id": "d60-sign-9",
        "house": 9,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.47333333333333333,
          "width": 0.015625,
          "height": 0.01
        }
      },
      {
        "id": "d60-sign-10",
        "house": 10,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.4825
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.47333333333333333,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d60-sign-11",
        "house": 11,
        "point": {
          "x": 0.5502232142857143,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.53125,
          "y": 0.535,
          "width": 0.018973214285714284,
          "height": 0.01
        }
      },
      {
        "id": "d60-sign-12",
        "house": 12,
        "point": {
          "x": 0.4497767857142857,
          "y": 0.5441666666666667
        },
        "labelBounds": {
          "measured": true,
          "x": 0.4341517857142857,
          "y": 0.535,
          "width": 0.015625,
          "height": 0.01
        }
      }
    ],
    "lagnaAnchor": {
      "id": "d60-lagna",
      "point": {
        "x": 0.5,
        "y": 0.4058333333333333
      }
    },
    "placementRegions": [
      {
        "id": "d60-placement-1",
        "house": 1,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.425,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-2",
        "house": 2,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-3",
        "house": 3,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-4",
        "house": 4,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-5",
        "house": 5,
        "bounds": {
          "measured": true,
          "x": 0.20647321428571427,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-6",
        "house": 6,
        "bounds": {
          "measured": true,
          "x": 0.25,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-7",
        "house": 7,
        "bounds": {
          "measured": true,
          "x": 0.41294642857142855,
          "y": 0.5366666666666666,
          "width": 0.17522321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-8",
        "house": 8,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.625,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-9",
        "house": 9,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.5516666666666666,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-10",
        "house": 10,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.4675,
          "width": 0.14397321428571427,
          "height": 0.065
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-11",
        "house": 11,
        "bounds": {
          "measured": true,
          "x": 0.65625,
          "y": 0.44416666666666665,
          "width": 0.11272321428571429,
          "height": 0.06916666666666667
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      },
      {
        "id": "d60-placement-12",
        "house": 12,
        "bounds": {
          "measured": true,
          "x": 0.6060267857142857,
          "y": 0.3525,
          "width": 0.14397321428571427,
          "height": 0.04583333333333333
        },
        "arrangements": [
          "vertical-stack",
          "compact-horizontal-row"
        ]
      }
    ],
    "typography": {
      "titleToBody": 1.35,
      "labelToBody": 1.15,
      "lineHeight": 1.15
    },
    "tableColumns": [
      {
        "id": "graha",
        "widthRatio": 0.17
      },
      {
        "id": "sign",
        "widthRatio": 0.17
      },
      {
        "id": "house",
        "widthRatio": 0.17
      },
      {
        "id": "degree",
        "widthRatio": 0.18
      },
      {
        "id": "nakshatra",
        "widthRatio": 0.31
      }
    ],
    "groupingPolicy": "vertical-diamond-house"
  }
] as const satisfies readonly KundliReferenceMeasurement[];

export const MEASURED_EQUIVALENCE_GROUPS = [{ id: 'batch-2-diamond-frame', charts: ['chandra', 'surya', 'd40', 'd10', 'd3', 'd24', 'd16', 'd7', 'd60', 'd2', 'd12', 'd45', 'd20', 'd27', 'd30'], fields: ['viewBox', 'aspectRatio', 'frameBounds', 'outerFrameBounds', 'innerFrameBounds', 'frameSegments', 'lineSegments', 'typography', 'tableBounds', 'tableColumns'] as const, rationale: 'All 15 source JPGs were pixel-inspected: geometry is equivalent; content and source bytes differ.' }] as const;

export async function measureKundliReferences(): Promise<KundliReferenceMeasurement[]> {
  const measured: KundliReferenceMeasurement[] = [];
  for (const reference of KUNDLI_REFERENCE_MEASUREMENTS) {
    const metadata = await sharp(path.resolve('reference/Kundli', reference.filename)).metadata();
    const bytes = await fs.readFile(path.resolve('reference/Kundli', reference.filename));
    const { width, height } = metadata;
    if (!isPositiveFinite(width) || !isPositiveFinite(height)) throw new Error(`Invalid dimensions for ${reference.filename}: ${width}x${height}`);
    const actualHash = createHash('sha256').update(bytes).digest('hex').toUpperCase();
    if (actualHash !== reference.sourceHash || width !== reference.dimensions.width || height !== reference.dimensions.height) throw new Error(`Source metadata mismatch for ${reference.chartId}: ${reference.filename}`);
    measured.push(reference);
  }
  return measured;
}

function isPositiveFinite(value: number | undefined): value is number { return value !== undefined && Number.isFinite(value) && value > 0; }

if (import.meta.main) console.log(JSON.stringify(await measureKundliReferences(), null, 2));
