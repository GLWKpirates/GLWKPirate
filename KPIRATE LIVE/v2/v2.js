/* KPIRATE V2 (Cincinnati): the redesigned Cincinnati district, drawn by the main app while Cincinnati is the picked district. */
(function () {

/* Snapshot for the design preview: Cincinnati district, business day Tue Dec 8 2026 (final). */
var TODAY = '2026-12-08';
var DAYS_LEFT_TODAY = 24; // Dec 8 through Dec 31
/* [date, store, guests, revenue, totalCR, opps, ppv, ppvCR, ups, aiaSubmits, aiaGreen, aiaCR, accySale, htp] */
var ROWS = [["2026-11-09","1163",15,22.5,0,0,0,0,0,0,3,0,50,0],["2026-11-10","1163",35,924.45,0.0857,3,3,0.0857,0,0,4,0,101,0],["2026-11-11","1163",38,75,0.0263,1,0,0,1,0,4,0,0,0],["2026-11-12","1163",31,54,0,0,0,0,0,0,1,0,120,0],["2026-11-13","1163",36,380,0.0556,2,0,0,1,1,3,0.3333,0,0],["2026-11-14","1163",50,494,0.08,4,1,0.02,2,0,6,0,0,0],["2026-11-15","1163",32,819.5,0.0938,3,2,0.0625,1,0,2,0,250,0],["2026-11-16","1163",35,0,0,0,0,0,0,0,2,0,0,0],["2026-11-17","1163",23,524.25,0.1304,3,1,0.0435,1,0,4,0,105,0],["2026-11-18","1163",20,0,0,0,0,0,0,0,1,0,0,0],["2026-11-19","1163",29,385.55,0.0345,1,1,0.0345,0,0,1,0,179,1],["2026-11-20","1163",31,255,0.0323,1,1,0.0323,0,0,2,0,0,0],["2026-11-21","1163",43,207,0.0465,2,0,0,1,0,5,0,0,1],["2026-11-22","1163",19,0,0,0,0,0,0,0,1,0,0,0],["2026-11-23","1163",21,2836.55,0.8095,17,7,0.3333,1,1,3,0.3333,159,0],["2026-11-24","1163",34,82,0.0294,1,0,0,1,0,3,0,0,0],["2026-11-25","1163",41,818.75,0.1707,7,1,0.0244,3,0,7,0,95,1],["2026-11-27","1163",44,1049.15,0.1818,8,1,0.0227,6,0,10,0,567,0],["2026-11-28","1163",34,281.55,0.0882,3,0,0,3,0,1,0,79,0],["2026-11-29","1163",28,0,0,0,0,0,0,0,2,0,0,0],["2026-11-30","1163",28,0,0,0,0,0,0,0,2,0,0,0],["2026-12-01","1163",24,75,0.0417,1,0,0,1,0,7,0,0,0],["2026-12-02","1163",33,261.5,0.0909,3,0,0,2,0,4,0,50,0],["2026-12-03","1163",19,397.55,0.1053,2,1,0.0526,0,0,2,0,39,0],["2026-12-04","1163",29,164,0.069,2,0,0,2,0,7,0,0,0],["2026-12-05","1163",47,1086.8,0.1277,6,2,0.0426,3,1,8,0.125,144,0],["2026-12-06","1163",16,82,0.0625,1,0,0,1,0,3,0,0,0],["2026-12-07","1163",29,202,0.069,2,0,0,2,0,8,0,100,0],["2026-12-08","1163",26,725.25,0.0769,2,2,0.0769,0,0,3,0,225,1],["2026-11-09","317",22,381.55,0.0909,2,1,0.0455,0,0,4,0,99,0],["2026-11-10","317",32,220.25,0.0625,2,0,0,2,0,3,0,125,0],["2026-11-11","317",19,201.75,0.1579,3,0,0,2,0,3,0,15,0],["2026-11-12","317",23,349,0.087,2,1,0.0435,0,0,1,0,60,0],["2026-11-13","317",23,0,0,0,0,0,0,0,3,0,0,0],["2026-11-14","317",39,1087.8,0.2051,8,1,0.0256,7,0,4,0,384,0],["2026-11-15","317",26,1100.55,0.2692,7,2,0.0769,5,0,2,0,179,0],["2026-11-16","317",27,132,0.037,1,0,0,1,0,2,0,0,1],["2026-11-17","317",19,100,0.0526,1,0,0,1,0,1,0,40,0],["2026-11-18","317",16,1322.55,0.625,10,3,0.1875,3,1,3,0.3333,39,0],["2026-11-19","317",38,63,0,0,0,0,0,0,2,0,140,0],["2026-11-20","317",25,299.5,0.04,1,1,0.04,0,0,2,0,50,0],["2026-11-21","317",41,823.3,0.122,5,1,0.0244,4,0,2,0,534,0],["2026-11-22","317",9,342.05,0.1111,1,0,0,0,1,2,0.5,249,0],["2026-11-23","317",23,22.05,0,0,0,0,0,0,1,0,49,0],["2026-11-24","317",28,587,0.1786,5,1,0.0357,4,0,1,0,40,0],["2026-11-25","317",39,996.8,0.1538,6,1,0.0256,4,1,5,0.2,264,0],["2026-11-27","317",67,2272.7,0.2537,17,3,0.0448,12,0,5,0,846,0],["2026-11-28","317",22,690.55,0.2273,5,1,0.0455,3,0,1,0,199,0],["2026-11-29","317",16,307,0.25,4,0,0,2,0,2,0,0,0],["2026-11-30","317",36,457.05,0.1111,4,1,0.0278,2,0,3,0,69,0],["2026-12-01","317",29,1327,0.2759,8,4,0.1379,4,0,4,0,0,0],["2026-12-02","317",25,709.7,0.12,3,2,0.08,1,0,0,null,246,0],["2026-12-03","317",34,354.55,0.0882,3,0,0,2,0,6,0,339,0],["2026-12-04","317",15,1580,0.6,9,4,0.2667,1,0,5,0,120,1],["2026-12-05","317",25,1024.8,0.2,5,1,0.04,2,2,5,0.4,324,0],["2026-12-06","317",19,607.5,0.1579,3,1,0.0526,1,1,4,0.25,90,0],["2026-12-07","317",37,1861.85,0.2432,9,4,0.1081,3,1,7,0.1429,493,0],["2026-12-08","317",24,872,0.1667,4,2,0.0833,1,1,4,0.25,0,0],["2026-11-09","319",47,1185.15,0.1489,7,2,0.0426,4,0,13,0,367,0],["2026-11-10","319",46,516.6,0.0652,3,1,0.0217,1,0,6,0,128,0],["2026-11-11","319",50,1239.1,0.08,4,2,0.04,2,0,9,0,558,0],["2026-11-12","319",30,561,0.1,3,0,0,1,1,3,0.3333,260,0],["2026-11-13","319",57,2048.55,0.193,11,4,0.0702,7,0,15,0,439,1],["2026-11-14","319",51,2408.6,0.3529,18,2,0.0392,9,1,13,0.0769,568,0],["2026-11-15","319",27,696.9,0.1481,4,1,0.037,3,0,6,0,102,0],["2026-11-16","319",48,1582.5,0.2292,11,3,0.0625,5,0,8,0,110,0],["2026-11-17","319",54,1012.55,0.0926,5,2,0.037,2,0,7,0,299,0],["2026-11-18","319",19,930.25,0.3158,6,2,0.1053,3,0,7,0,165,0],["2026-11-19","319",46,558.5,0.087,4,1,0.0217,3,0,8,0,110,0],["2026-11-20","319",42,2140.3,0.2381,10,5,0.119,3,0,9,0,454,0],["2026-11-21","319",47,1559.55,0.2979,14,2,0.0426,5,0,10,0,319,0],["2026-11-22","319",16,0,0,0,0,0,0,0,5,0,0,0],["2026-11-23","319",78,3346.5,0.2821,22,4,0.0513,14,2,21,0.0952,310,0],["2026-11-24","319",47,1232.45,0.2128,10,0,0,5,1,14,0.0714,221,0],["2026-11-25","319",62,2371.1,0.2097,13,4,0.0645,5,1,11,0.0909,478,0],["2026-11-27","319",75,3091.85,0.2667,20,3,0.04,16,1,20,0.05,393,0],["2026-11-28","319",64,1318.55,0.1094,7,1,0.0156,3,2,13,0.1538,279,0],["2026-11-29","319",26,530.1,0.1538,4,0,0,2,0,8,0,258,0],["2026-11-30","319",42,849.35,0.1429,6,1,0.0238,3,0,13,0,203,0],["2026-12-01","319",55,1013.2,0.1455,8,0,0,8,0,14,0,476,0],["2026-12-02","319",34,840.25,0.2353,8,0,0,6,0,11,0,265,0],["2026-12-03","319",37,302.3,0.0811,3,0,0,3,0,9,0,94,0],["2026-12-04","319",38,1424.6,0.2895,11,1,0.0263,8,0,17,0,308,0],["2026-12-05","319",68,2264.65,0.1618,11,5,0.0735,4,0,10,0,717,1],["2026-12-06","319",21,0,0,0,0,0,0,0,3,0,0,0],["2026-12-07","319",69,2655.8,0.2174,15,5,0.0725,9,0,15,0,524,0],["2026-12-08","319",43,1324.15,0.2093,9,2,0.0465,3,0,10,0,247,1],["2026-11-09","325",23,548.65,0.087,2,1,0.0435,1,0,3,0,137,0],["2026-11-10","325",20,196.95,0.05,1,0,0,1,0,6,0,271,0],["2026-11-11","325",18,908.35,0.2222,4,1,0.0556,1,2,1,2,63,0],["2026-11-12","325",22,614.85,0.1364,3,1,0.0455,1,0,2,0,213,1],["2026-11-13","325",28,509.05,0.1429,4,0,0,3,1,3,0.3333,89,0],["2026-11-14","325",26,521.8,0.1923,5,0,0,5,0,4,0,184,0],["2026-11-15","325",10,180.55,0.1,1,0,0,1,0,2,0,219,0],["2026-11-16","325",32,349.8,0.0313,1,1,0.0313,0,0,4,0,84,0],["2026-11-17","325",19,17.55,0,0,0,0,0,0,3,0,39,0],["2026-11-18","325",18,961.05,0.2222,4,3,0.1667,1,0,2,0,169,0],["2026-11-19","325",19,330,0.1053,2,1,0.0526,0,0,1,0,0,0],["2026-11-20","325",14,377.5,0.1429,2,0,0,1,1,2,0.5,50,1],["2026-11-21","325",22,1075.75,0.2273,5,3,0.1364,2,0,3,0,215,0],["2026-11-22","325",3,0,0,0,0,0,0,0,1,0,0,0],["2026-11-23","325",24,0,0,0,0,0,0,0,2,0,0,0],["2026-11-24","325",24,0,0,0,0,0,0,0,1,0,0,0],["2026-11-25","325",32,1363.75,0.2188,7,3,0.0938,4,0,4,0,215,0],["2026-11-27","325",35,1437.95,0.2286,8,2,0.0571,4,1,5,0.2,211,0],["2026-11-28","325",33,2271.5,0.4848,16,6,0.1818,3,1,2,0.5,210,0],["2026-11-29","325",18,858.55,0.2222,4,2,0.1111,0,0,2,0,299,0],["2026-11-30","325",24,445.05,0.0833,2,1,0.0417,1,0,2,0,129,0],["2026-12-01","325",20,22.5,0,0,0,0,0,0,1,0,50,0],["2026-12-02","325",21,611.8,0.0952,2,1,0.0476,0,1,2,0.5,44,1],["2026-12-03","325",19,1056.35,0.4211,8,2,0.1053,3,1,3,0.3333,203,0],["2026-12-04","325",9,11.25,0,0,0,0,0,0,2,0,25,0],["2026-12-05","325",20,1740.6,0.3,6,5,0.25,0,1,2,0.5,268,0],["2026-12-06","325",20,1063.55,0.35,7,2,0.1,4,0,4,0,199,0],["2026-12-07","325",23,437.8,0.087,2,0,0,1,1,2,0.5,184,0],["2026-12-08","325",11,0,0,0,0,0,0,0,3,0,0,0],["2026-11-09","327",23,234.25,0.087,2,0,0,2,0,6,0,45,0],["2026-11-10","327",34,495.5,0.1765,6,0,0,5,0,6,0,70,0],["2026-11-11","327",33,387.85,0.0606,2,0,0,2,0,4,0,513,0],["2026-11-12","327",28,847.1,0.1429,4,1,0.0357,2,1,2,0.5,218,0],["2026-11-13","327",33,754.5,0.0909,3,2,0.0606,1,0,3,0,250,0],["2026-11-14","327",20,1814.55,0.45,9,4,0.2,3,1,6,0.1667,199,0],["2026-11-15","327",0,0,null,0,0,null,0,0,0,null,0,0],["2026-11-16","327",40,637.8,0.15,6,0,0,5,0,7,0,244,0],["2026-11-17","327",30,424.3,0.1,3,0,0,3,0,6,0,174,0],["2026-11-18","327",7,185.3,0.2857,2,0,0,1,0,4,0,34,0],["2026-11-19","327",28,168,0.0357,1,0,0,1,0,10,0,80,0],["2026-11-20","327",14,588.8,0.1429,2,1,0.0714,0,1,3,0.3333,104,0],["2026-11-21","327",19,305,0.1053,2,1,0.0526,0,0,6,0,0,0],["2026-11-22","327",3,0,0,0,0,0,0,0,0,null,0,0],["2026-11-23","327",19,214.4,0.1053,2,0,0,2,0,1,0,112,0],["2026-11-24","327",27,487,0.1111,3,0,0,1,1,4,0.25,0,0],["2026-11-25","327",33,265.75,0.0606,2,0,0,2,0,3,0,115,0],["2026-11-27","327",42,2653.25,0.2857,12,6,0.1429,5,1,9,0.1111,345,0],["2026-11-28","327",22,210.8,0.0909,2,0,0,2,0,6,0,104,0],["2026-11-29","327",1,0,0,0,0,0,0,0,0,null,0,0],["2026-11-30","327",25,872.65,0.12,3,3,0.12,0,0,5,0,17,0],["2026-12-01","327",23,792.15,0.1304,3,1,0.0435,1,1,7,0.1429,167,1],["2026-12-02","327",13,150,0.1538,2,0,0,2,0,6,0,0,0],["2026-12-03","327",37,951.95,0.2432,9,1,0.027,2,0,5,0,151,0],["2026-12-04","327",13,501.3,0.3077,4,0,0,4,0,6,0,274,0],["2026-12-05","327",32,1151.75,0.25,8,1,0.0313,5,0,7,0,415,0],["2026-12-06","327",4,200,0.5,2,0,0,2,0,2,0,0,0],["2026-12-07","327",27,935,0.2593,7,1,0.037,0,1,7,0.1429,0,0],["2026-12-08","327",23,380,0.087,2,1,0.0435,0,0,2,0,0,0],["2026-11-09","401",34,83.95,0,0,0,0,0,0,2,0,171,0],["2026-11-10","401",71,1799,0.0986,7,5,0.0704,0,2,2,1,0,0],["2026-11-11","401",50,549,0.04,2,1,0.02,0,1,1,1,0,0],["2026-11-12","401",49,75,0.0204,1,0,0,1,0,1,0,0,0],["2026-11-13","401",20,150,0.1,2,0,0,2,0,2,0,0,0],["2026-11-14","401",42,1712,0.1667,7,6,0.1429,1,0,3,0,0,0],["2026-11-15","401",19,0,0,0,0,0,0,0,0,null,0,0],["2026-11-16","401",54,444,0.037,2,1,0.0185,1,0,4,0,0,0],["2026-11-17","401",30,765,0.1,3,3,0.1,0,0,2,0,0,0],["2026-11-18","401",30,156.5,0.0333,1,0,0,1,0,3,0,150,0],["2026-11-19","401",37,10.8,0,0,0,0,0,0,1,0,24,0],["2026-11-20","401",38,380,0.0789,3,0,0,2,1,5,0.2,0,0],["2026-11-21","401",31,562,0.1613,5,1,0.0323,4,0,2,0,0,0],["2026-11-22","401",7,0,0,0,0,0,0,0,1,0,0,0],["2026-11-23","401",45,230,0.0222,1,0,0,0,1,1,1,0,0],["2026-11-24","401",33,75,0.0303,1,0,0,1,0,3,0,0,0],["2026-11-25","401",37,279.25,0.0811,3,0,0,3,0,1,0,105,0],["2026-11-27","401",59,1967.75,0.2203,13,5,0.0847,8,0,9,0,95,0],["2026-11-28","401",36,272.25,0.0833,3,0,0,3,0,1,0,105,0],["2026-11-29","401",21,0,0,0,0,0,0,0,0,null,0,0],["2026-11-30","401",46,516,0.1304,6,0,0,4,0,4,0,100,0],["2026-12-01","401",44,801.8,0.0909,4,1,0.0227,2,1,6,0.1667,324,0],["2026-12-02","401",53,342.8,0.0189,1,0,0,0,1,0,null,84,0],["2026-12-03","401",42,1223.05,0.119,5,3,0.0714,0,1,3,0.3333,229,0],["2026-12-04","401",36,1080.35,0.1389,5,2,0.0556,2,1,1,1,423,0],["2026-12-05","401",41,537,0.122,5,0,0,3,1,2,0.5,0,0],["2026-12-06","401",17,305,0.1176,2,1,0.0588,0,0,2,0,0,0],["2026-12-07","401",35,469.55,0.0571,2,0,0,1,1,1,1,199,0],["2026-12-08","401",49,225,0.0612,3,0,0,2,0,6,0,0,0],["2026-11-09","501",67,1221.9,0.1194,8,2,0.0299,2,0,14,0,202,1],["2026-11-10","501",50,966,0.1,5,1,0.02,3,1,6,0.1667,100,0],["2026-11-11","501",81,1951.05,0.0988,8,6,0.0741,1,0,7,0,609,0],["2026-11-12","501",62,1147,0.0968,6,3,0.0484,0,0,2,0,0,1],["2026-11-13","501",71,1766,0.1549,11,4,0.0563,2,0,13,0,0,1],["2026-11-14","501",84,3252.65,0.2262,19,6,0.0714,7,1,18,0.0556,177,2],["2026-11-15","501",31,536.85,0.1935,6,0,0,5,0,4,0,213,0],["2026-11-16","501",55,1193.55,0.1636,9,1,0.0182,7,1,9,0.1111,139,0],["2026-11-17","501",73,1666,0.1644,12,3,0.0411,5,0,12,0,120,1],["2026-11-18","501",24,1470,0.3333,8,4,0.1667,0,0,2,0,0,2],["2026-11-19","501",69,2417.3,0.2174,15,5,0.0725,3,1,16,0.0625,434,1],["2026-11-20","501",62,1639.3,0.1613,10,4,0.0645,2,0,11,0,274,1],["2026-11-21","501",44,1253,0.1136,5,4,0.0909,1,0,9,0,80,0],["2026-11-22","501",10,387,0.3,3,0,0,2,1,4,0.25,0,0],["2026-11-23","501",63,3056.75,0.2698,17,10,0.1587,0,0,13,0,135,2],["2026-11-24","501",70,2273.25,0.1714,12,6,0.0857,0,0,9,0,65,2],["2026-11-25","501",33,637,0.1212,4,1,0.0303,1,0,2,0,0,1],["2026-11-27","501",92,4020,0.2826,26,4,0.0435,13,5,17,0.2941,440,1],["2026-11-28","501",41,3295.65,0.4146,17,9,0.2195,6,1,11,0.0909,277,0],["2026-11-29","501",21,546.55,0.1905,4,0,0,2,0,2,0,199,0],["2026-11-30","501",82,2975.75,0.2195,18,5,0.061,6,1,19,0.0526,175,4],["2026-12-01","501",91,3723.55,0.1978,18,10,0.1099,2,1,19,0.0526,219,1],["2026-12-02","501",91,3982.85,0.2088,19,12,0.1319,1,1,11,0.0909,193,1],["2026-12-03","501",91,1820.5,0.1099,10,4,0.044,1,1,15,0.0667,70,1],["2026-12-04","501",32,760,0.25,8,0,0,8,0,8,0,120,0],["2026-12-05","501",71,3391.75,0.2817,20,9,0.1268,4,1,12,0.0833,55,2],["2026-12-06","501",25,883.35,0.16,4,2,0.08,2,0,4,0,243,0],["2026-12-07","501",61,1984.35,0.2131,13,4,0.0656,7,0,13,0,343,1],["2026-12-08","501",75,1940.6,0.12,9,4,0.0533,2,1,12,0.0833,488,0],["2026-11-09","502",17,139.8,0.0588,1,0,0,1,0,5,0,144,0],["2026-11-10","502",27,591,0.1111,3,1,0.037,2,0,5,0,0,0],["2026-11-11","502",28,611.75,0.1429,4,1,0.0357,1,0,7,0,55,1],["2026-11-12","502",21,67.05,0,0,0,0,0,0,2,0,149,0],["2026-11-13","502",20,125,0.05,1,0,0,0,0,3,0,0,0],["2026-11-14","502",26,639.05,0.0769,2,2,0.0769,0,0,7,0,49,0],["2026-11-15","502",11,143.25,0.0909,1,0,0,1,0,3,0,25,0],["2026-11-16","502",8,244.5,0.125,1,0,0,1,0,1,0,250,0],["2026-11-17","502",23,655.25,0.1739,4,1,0.0435,3,0,5,0,105,0],["2026-11-18","502",25,375.35,0.08,2,0,0,2,0,6,0,343,0],["2026-11-19","502",33,519,0.0909,3,1,0.0303,1,0,7,0,0,0],["2026-11-20","502",26,1192.05,0.3077,8,3,0.1154,2,1,9,0.1111,89,0],["2026-11-21","502",20,231.25,0.05,1,0,0,1,0,10,0,125,0],["2026-11-22","502",10,360.75,0.3,3,0,0,2,0,3,0,115,0],["2026-11-23","502",15,188.25,0.0667,1,0,0,1,0,0,null,125,0],["2026-11-24","502",20,155.85,0.05,1,0,0,1,0,6,0,53,0],["2026-11-25","502",30,1513.8,0.2,6,3,0.1,2,1,13,0.0769,344,0],["2026-11-27","502",28,1173.55,0.3214,9,0,0,7,1,11,0.0909,99,0],["2026-11-28","502",26,425,0.1538,4,0,0,3,0,6,0,120,0],["2026-11-29","502",12,29.25,0,0,0,0,0,0,2,0,65,0],["2026-11-30","502",21,454.15,0.1429,3,0,0,3,0,5,0,367,0],["2026-12-01","502",23,444,0.087,2,1,0.0435,1,0,5,0,0,0],["2026-12-02","502",27,268.05,0.037,1,1,0.037,0,0,3,0,29,0],["2026-12-03","502",19,525.05,0.1579,3,1,0.0526,1,0,7,0,29,0],["2026-12-04","502",13,416.75,0.1538,2,0,0,1,1,7,0.1429,75,0],["2026-12-05","502",28,605.8,0.1429,4,0,0,3,0,7,0,284,0],["2026-12-06","502",10,36.9,0,0,0,0,0,0,1,0,82,0],["2026-12-07","502",17,1188.5,0.2941,5,3,0.1765,2,0,6,0,210,0],["2026-12-08","502",27,1567.55,0.3333,9,2,0.0741,6,1,6,0.1667,79,0]];
/* store: [name, SM, full location, goals {voice, internet, ups, accy, rev}, month-to-date through Dec 7 {voice, ups, internet, accy, rev}, last sold (Call Feed) {ppv, aia, htp}] */
var STORES = {
  '501':  ['Newport', 'David Richardson', 'KY Newport #501', [94, 27, 200, 12043.49, 55092, 20], [39, 47, 3, 1246.96, 19415.05, 6], ['2026-12-08', '2026-12-08', '2026-12-07']],
  '502':  ['Ft. Wright', 'Stephen Cardwell', 'KY Fort Wright #502', [36, 13, 92, 5250.34, 24200, 15], [8, 9, 1, 747.47, 3912.62, 0], ['2026-12-08', '2026-12-08', '2026-11-11']],
  '319':  ['Sycamore', 'Aaron Barber', 'OH Cincinnati 2 Sycamore #319', [66, 24, 173, 9885.67, 45652, 25], [19, 42, 0, 2448.33, 11220.71, 2], ['2026-12-08', '2026-11-28', '2026-12-08']],
  '317':  ['Piqua', 'Joey Everidge', 'OH Piqua #317', [35, 11, 98, 5450.32, 24714, 15], [19, 18, 4, 1749.36, 8487.88, 1], ['2026-12-08', '2026-12-08', '2026-12-04']],
  '1163': ['Hamilton', 'Brandon Carpenter', 'OH Hamilton Main #1163', [47, 15, 122, 6925.86, 31579, 15], [3, 13, 1, 436.46, 2605.17, 1], ['2026-12-08', '2026-12-05', '2026-12-08']],
  '327':  ['Lebanon', 'Mike Sander', 'OH Lebanon #327', [32, 11, 81, 4613.23, 21281, 15], [3, 24, 2, 853.51, 4612.58, 1], ['2026-12-08', '2026-12-07', '2026-12-01']],
  '401':  ['Lawrenceburg', 'Jay Spicer', 'IN Lawrenceburg #401', [51, 13, 141, 7903.04, 35354, 10], [7, 11, 7, 1422.91, 5375.7, 1], ['2026-12-06', '2026-12-07', '2026-12-04']],
  '325':  ['Harrison', 'Jay Isham', 'OH Harrison #325', [34, 12, 86, 4932.54, 22654, 15], [8, 8, 4, 949.04, 4308.04, 1], ['2026-12-06', '2026-12-07', '2026-12-02']]
};

/* Daily Ops Review, Coachings and Bounty Hunter: Cincinnati rows only, as they read on Dec 9 2026. */
var OPS_UPDATED = 'Mon, Dec 7';
var OPS_DATES = ['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06','2026-12-07'];
// Daily device scans, Dec 1 to Dec 7
var OPS_SCANS = {
  '401': ['Counted','Counted','Counted','Counted','Counted','No Count','Adjusted Error'],
  '502': ['Counted','Counted','Counted','Counting','Counted','Counted','Counted'],
  '501': ['Counted','No Count','Counted','Counted','Counted','Counted','Adjustment Error'],
  '319': ['Counted','Counted','Counted','Counted','Counted','Counted','Counted'],
  '1163':['Counted','Counted','Counted','Counted','Counted','No Count','Adjusted'],
  '325': ['Counted','Counted','Counted','Counted','Counted','Counted','Counted'],
  '327': ['Counted','Counted','Counted','Counted','Counted','Counted','Counted'],
  '317': ['Counted','Counted','Counted','Counted','Counting','Counted','Counting']
};
// Closing checklist, Dec 1 to Dec 7: true = closed out, false = NO
var OPS_CLOSE = {
  '401': [true,false,true,true,true,true,true], '502': [true,true,true,true,true,true,true],
  '501': [true,false,true,true,true,true,true], '319': [true,true,true,true,true,true,true],
  '1163':[true,true,true,true,true,true,true],  '325': [true,true,true,true,true,true,true],
  '327': [true,true,true,true,true,true,true],  '317': [true,true,true,true,true,true,true]
};
var OPS_MERCH = { '401': [90,'10/12'], '502': [100,'10/12'], '501': [100,'10/17'], '319': [90,'10/19'], '1163': [100,'10/17'], '325': [100,'10/09'], '327': [100,'10/18'], '317': [90,'10/18'] };
// Device Alive: [compliance %, devices not running DA, devices offline]
var OPS_DA = {"317": [94, ["SMGTabS10FE, IMEI unknown"], []], "401": [94, ["ATTAmiGOJrTab2, IMEI unknown"], ["GooglePixel11Pro, IMEI 356881190715105", "MotoEdge26, IMEI 353793480882490", "SMGTabA11+5G, IMEI 354041750381382"]], "502": [94, ["SMGA375G, IMEI unknown"], []]};
var OPS_COUNT = { '327': 'SIMs count: adjustment error' };
// [store, item, detail, date or age, value]
var OPS_ITEMS = {"facilities": [["502", "Carpet cleaning", "Open, assigned to Daniel Bertin", "Requested 11/11"], ["317", "Plumbing", "Pending, assigned to Daniel Bertin", "Requested 12/5"]], "shrink": [["325", "HUB SAG BGW530 900", "Physical adjust out, sellable", "11/4", "L96BA6HB020891"], ["327", "BBA APL IPH 16PM 512GB BLK", "Physical adjust out, non-sellable", "12/1", "357031376167270"]], "nonsell": [["1163", "BBA APL IPH 16PM 256GB GLD", "Next return", 2, 460, "355067541420808"], ["1163", "BBA APL IPH 16PM 256GB WHT", "Next return", 1, 460, "356864562871904"], ["319", "BBA APL IPH 17PM 256GB BLU", "Next return", 1, 585, "355190200947026"], ["325", "PHO APL IPH 17PM 256GB ORA", "No return due", 1, 1199.99, "350005793845103"], ["325", "BBA APL IPH 17PM 256GB ORA", "Next return", 1, 585, "357826990632041"], ["325", "REF SAG BGW530 900", "No return due", 1, 0, "L96BA6DW006329"], ["327", "PHO APL IPH 18P 256GB BUR", "No return due", 5, 1199.99, "357242355768992"], ["327", "BBA APL IPH 17PM 256GB BLU", "Next return", 5, 585, "355224250309884"], ["501", "BBA APL IPH 16PL 128GB BLK", "Next return", 2, 310, "351145641628738"]], "hyla": [["325", "iPhone 13 128GB", "Shawn Wright", "12/5", 115, "353763867268134"]], "eol": [["501", "WRB APL SE3 SM 40 STL A STL", "355041764038282"]], "restock": [["502", 55], ["1163", 55], ["501", 55], ["327", 55]]};
var OPS_OBSOLETE = { '401': 41, '501': 43, '502': 41, '1163': 32, '325': 42, '327': 28, '319': 26, '317': 0 };
// November comp offsets: district total and by employee
var OPS_COMP = { total: 377.59, period: 'Nov 1 to Nov 30', people: [['Mike Sander','327',107.5],['Stephen Cardwell','502',70],['Debbie Benoit','319',54.6],['Nathan Kasten','501',39.99],['David Richardson','501',27.5],['Jay Isham','325',23],['Shawn Wright','325',20],['Brandon Carpenter','1163',10],['Aaron Snider','327',7.5],['William Howell','317',5]] };

/* Coaching_Status: [store, done 1st half, need 1st half, still need 1st, done 2nd, need 2nd, still need 2nd] */
var COACH_UPDATED = 'Dec 8, 11:08 PM';
var COACH = {
  '401': [0,2,['Billy Billiter','Bryan Cole'],0,2,['Billy Billiter','Bryan Cole']],
  '502': [2,2,[],0,2,['Jonathan Schiller','Vance Wiggins']],
  '501': [0,3,['Christian Poncio','Nathan Kasten','Ryan Combs'],0,3,['Christian Poncio','Nathan Kasten','Ryan Combs']],
  '319': [0,4,['Alain Fabien','Debbie Benoit','Jacob Evans','Kayla Freeman'],0,4,['Alain Fabien','Debbie Benoit','Jacob Evans','Kayla Freeman']],
  '1163':[2,2,[],0,2,['Alexis Cox','Tuesday Pope']],
  '325': [0,1,['Shawn Wright'],0,1,['Shawn Wright']],
  '327': [0,2,['Aaron Snider','Taylor Harner'],0,2,['Aaron Snider','Taylor Harner']],
  '317': [0,1,['Cameron Cline'],0,1,['Cameron Cline']]
};

/* Bounty_Hunter: weekly courses 1226. [name, store, course, % done, finished] */
var BOUNTY_EXPORTED = 'Dec 8';
var BOUNTY = [
  ['Cameron Cline','317','CE',100,'12/3'],['Taylor Harner','327','CE',100,'12/3'],['Ryan Combs','501','CE',100,'12/7'],['Alain Fabien','319','CE',100,'12/7'],
  ['Vance Wiggins','502','CE',100,'12/4'],['Christian Poncio','501','CE',100,'12/3'],['Jacob Evans','319','CE',100,'12/5'],['Shawn Wright','325','CE',100,'12/3'],
  ['Bryan Cole','401','CE',100,'12/4'],['Debbie Benoit','319','CE',100,'12/3'],['Alexis Cox','1163','CE',100,'12/4'],['Aaron Snider','327','CE',100,'12/7'],
  ['Jonathan Schiller','502','CE',100,'12/3'],['Billy Billiter','401','CE',0,''],['Nathan Kasten','501','CE',100,'12/7'],['Tuesday Pope','1163','CE',100,'12/3'],
  ['Mike Sander','327','SM',0,''],['Jay Isham','325','SM',100,'12/3'],['Brandon Carpenter','1163','SM',100,'12/4'],['Stephen Cardwell','502','SM',100,'12/3'],
  ['Kayla Freeman','319','SM',100,'12/3'],['Joey Everidge','317','SM',100,'12/3'],['Jay Spicer','401','SM',100,'12/4'],['David Richardson','501','SM',100,'12/4'],
  ['Aaron Barber','319','SM',100,'12/3'],['Gil Diaz','','DM',100,'12/5']
];

/* Obsolete Accessories: item rows by store. [SKU, item description, on hand] */
var OPS_OBS_ITEMS = {
  '325': [['4050U','CAS LAU WAVEAQUA IPH 17 AQU',1],['4053U','CAS BLJ ALTOSILCN IPH 17 BLK',1],['4061U','CAS SUP SILICONE IPH 17 PUR',1],['4067U','CAS BLJ CONFETTI IPH 17 MUL',3],['4069U','CAS VEL POSIEBOW IPH 17 PNK',1],['4083U','CAS VEL WHTOPALEP IPH 17 WHT',1],['4183T','CAS CSM CQSUNKDRM IPH 16 MUL',2],['4364U','CAS NCS SLIMMAG IPH 17 BLK',1],['4366U','CAS NCS HALODRIFT IPH 17 GRY',2],['4368U','CAS NCS HALODRIFT IPH 17P GRY',2],['4580T','CAS BDG ACEPROSMK SMGS25U BLK',2],['4583T','CAS UAG PLASMAXTE SMGS25U CLR',1],['4584T','CAS UAG PLASMAXTE SMGS25 CLR',2],['4585T','CAS UAG PLASMAXTE SMGS25P CLR',1],['4586T','CAS UAG PLYOPRO SMGS25U BLU',1],['4588T','CAS SPK PRESIDMAG SMGS25P CLR',1],['4589T','CAS SPK PRESIDMAG SMGS25U CLR',2],['4590T','CAS SPK PRESIDMAG SMGS25 CLR',2],['4591T','CAS OBX DEFNDRPRO SMGS25U BLK',1],['4592T','CAS SPK PRESIDGRP SMGS25U BLK',1],['4595T','CAS OBX DEFNDRPRO SMGS25 BLK',1],['4597T','CAS OBX DEFNDRPRO SMGS25P BLK',1],['4598T','CAS CSM FLORALGEM SMGS25 MUL',2],['4602T','CAS CSM PELPRTCTR SMGS25U BLK',2],['4603T','CAS CSM FLORALGEM SMGS25 MUL',2],['4610T','CAS CSM PELPRTCTR SMGS25P BLK',2],['4672T','CAS CSM CSBTOUGH SMA365G BLK',1],['4573T','SCP BDG PURE3 SMGS25P CLR',1],['4579T','SCP ZAG GLASELITE SMGS25U CLR',1]],
  '401': [['4019Q','CHR SUP PGLSUSBC WALL WHT',1],['4627Q','CAB SCO 4FTUSBCV2 LIGHTNG BLK',1],['4942R','CAB SCO 6FTUSBCV2 TYPE C WHT',2],['4713T','CAS CSM FLFAUXCRC IPH 16P BLK',1],['4731T','CAS BGL REFLECTOR SMGS25E BLK',2],['4020U','CAS CSM BLDTORTSE IPH 17P MUL',1],['4036U','CAS LNT CHECKNUET IPH 17P MUL',2],['4061U','CAS SUP SILICONE IPH 17 PUR',1],['4067U','CAS BLJ CONFETTI IPH 17 MUL',1],['4364U','CAS NCS SLIMMAG IPH 17 BLK',1],['4366U','CAS NCS HALODRIFT IPH 17 GRY',1],['4368U','CAS NCS HALODRIFT IPH 17P GRY',1],['4580T','CAS BDG ACEPROSMK SMGS25U BLK',1],['4583T','CAS UAG PLASMAXTE SMGS25U CLR',2],['4584T','CAS UAG PLASMAXTE SMGS25 CLR',2],['4585T','CAS UAG PLASMAXTE SMGS25P CLR',1],['4586T','CAS UAG PLYOPRO SMGS25U BLU',1],['4589T','CAS SPK PRESIDMAG SMGS25U CLR',1],['4591T','CAS OBX DEFNDRPRO SMGS25U BLK',2],['4592T','CAS SPK PRESIDGRP SMGS25U BLK',1],['4596T','CAS SPK PRESIDGRP SMGS25P BLK',1],['4597T','CAS OBX DEFNDRPRO SMGS25P BLK',2],['4598T','CAS CSM FLORALGEM SMGS25 MUL',2],['4599T','CAS CSM PELPRTCTR SMGS25U BLK',1],['4601T','CAS CSM FLORALGEM SMGS25P MUL',2],['4603T','CAS CSM FLORALGEM SMGS25 MUL',1],['4610T','CAS CSM PELPRTCTR SMGS25P BLK',1],['4672T','CAS CSM CSBTOUGH SMA365G BLK',1],['4573T','SCP BDG PURE3 SMGS25P CLR',2],['4579T','SCP ZAG GLASELITE SMGS25U CLR',2]],
  '327': [['4163T','CAS ZAG CQXSILCNE IPH 16 BLK',1],['4001U','CAS CSM MOPEARLWH IPH 17P MUL',1],['4020U','CAS CSM BLDTORTSE IPH 17P MUL',1],['4050U','CAS LAU WAVEAQUA IPH 17 AQU',1],['4053U','CAS BLJ ALTOSILCN IPH 17 BLK',2],['4061U','CAS SUP SILICONE IPH 17 PUR',1],['4067U','CAS BLJ CONFETTI IPH 17 MUL',1],['4083U','CAS VEL WHTOPALEP IPH 17 WHT',2],['4232T','CAS ZAG PCDLYSTDB IPH 16P CLR',1],['4366U','CAS NCS HALODRIFT IPH 17 GRY',1],['4368U','CAS NCS HALODRIFT IPH 17P GRY',1],['4588T','CAS SPK PRESIDMAG SMGS25P CLR',2],['4589T','CAS SPK PRESIDMAG SMGS25U CLR',1],['4590T','CAS SPK PRESIDMAG SMGS25 CLR',1],['4591T','CAS OBX DEFNDRPRO SMGS25U BLK',1],['4592T','CAS SPK PRESIDGRP SMGS25U BLK',1],['4595T','CAS OBX DEFNDRPRO SMGS25 BLK',1],['4596T','CAS SPK PRESIDGRP SMGS25P BLK',2],['4597T','CAS OBX DEFNDRPRO SMGS25P BLK',1],['4602T','CAS CSM PELPRTCTR SMGS25U BLK',2],['4610T','CAS CSM PELPRTCTR SMGS25P BLK',1],['4573T','SCP BDG PURE3 SMGS25P CLR',2]],
  '502': [['4001U','CAS CSM MOPEARLWH IPH 17P MUL',1],['4020U','CAS CSM BLDTORTSE IPH 17P MUL',1],['4030U','CAS SPK EVOPROMG IPH 17P MUL',1],['4050U','CAS LAU WAVEAQUA IPH 17 AQU',1],['4061U','CAS SUP SILICONE IPH 17 PUR',1],['4067U','CAS BLJ CONFETTI IPH 17 MUL',1],['4069U','CAS VEL POSIEBOW IPH 17 PNK',1],['4070U','CAS BGL BTFLYGRVE IPH 17 MUL',1],['4083U','CAS VEL WHTOPALEP IPH 17 WHT',2],['4183T','CAS CSM CQSUNKDRM IPH 16 MUL',1],['4232T','CAS ZAG PCDLYSTDB IPH 16P CLR',2],['4364U','CAS NCS SLIMMAG IPH 17 BLK',1],['4366U','CAS NCS HALODRIFT IPH 17 GRY',2],['4368U','CAS NCS HALODRIFT IPH 17P GRY',2],['4580T','CAS BDG ACEPROSMK SMGS25U BLK',1],['4583T','CAS UAG PLASMAXTE SMGS25U CLR',1],['4584T','CAS UAG PLASMAXTE SMGS25 CLR',1],['4585T','CAS UAG PLASMAXTE SMGS25P CLR',2],['4586T','CAS UAG PLYOPRO SMGS25U BLU',2],['4588T','CAS SPK PRESIDMAG SMGS25P CLR',2],['4589T','CAS SPK PRESIDMAG SMGS25U CLR',1],['4590T','CAS SPK PRESIDMAG SMGS25 CLR',1],['4591T','CAS OBX DEFNDRPRO SMGS25U BLK',1],['4592T','CAS SPK PRESIDGRP SMGS25U BLK',1],['4595T','CAS OBX DEFNDRPRO SMGS25 BLK',1],['4597T','CAS OBX DEFNDRPRO SMGS25P BLK',1],['4598T','CAS CSM FLORALGEM SMGS25 MUL',1],['4599T','CAS CSM PELPRTCTR SMGS25U BLK',1],['4601T','CAS CSM FLORALGEM SMGS25P MUL',1],['4602T','CAS CSM PELPRTCTR SMGS25U BLK',1],['4603T','CAS CSM FLORALGEM SMGS25 MUL',1],['4672T','CAS CSM CSBTOUGH SMA365G BLK',1],['4906Q','CHR TLT SHLDBZL15W CHGPAD MUL',1],['4573T','SCP BDG PURE3 SMGS25P CLR',1]],
  '1163':[['4152T','CAS CSM CQXCLEAR IPH 16 CLR',1],['4001U','CAS CSM MOPEARLWH IPH 17P MUL',1],['4020U','CAS CSM BLDTORTSE IPH 17P MUL',1],['4030U','CAS SPK EVOPROMG IPH 17P MUL',1],['4036U','CAS LNT CHECKNUET IPH 17P MUL',1],['4050U','CAS LAU WAVEAQUA IPH 17 AQU',1],['4061U','CAS SUP SILICONE IPH 17 PUR',1],['4067U','CAS BLJ CONFETTI IPH 17 MUL',1],['4070U','CAS BGL BTFLYGRVE IPH 17 MUL',1],['4083U','CAS VEL WHTOPALEP IPH 17 WHT',1],['4232T','CAS ZAG PCDLYSTDB IPH 16P CLR',1],['4333U','CAS CSM MOPCHECKD IPH17PM BLK',2],['4340U','CAS CSM CRYSTLPVE IPH 17 RED',2],['4350U','CAS ZAG SNTCRZKCK IPH 17 GRN',1],['4351U','CAS CSM CRYSTLPVE IPH 17P RED',2],['4353U','CAS CSM MOPCHECKD IPH 17 BLK',2],['4357U','CAS CSM CRYSTLPVE IPH17PM RED',1],['4366U','CAS NCS HALODRIFT IPH 17 GRY',1],['4368U','CAS NCS HALODRIFT IPH 17P GRY',2],['4370U','CAS NCS SLIMMAG IPH 17P BLU',2],['4602T','CAS CSM PELPRTCTR SMGS25U BLK',1],['4672T','CAS CSM CSBTOUGH SMA365G BLK',2],['4991T','CAS LNT COTAGECOR IPH 17P MUL',1],['4906Q','CHR TLT SHLDBZL15W CHGPAD MUL',1],['4573T','SCP BDG PURE3 SMGS25P CLR',1]],
  '319': [['4226T','CAS CSM PELKVSHLD IPH 16P BLK',2],['4275S','SCP BDG PURE3EDGE 16PL15M CLR',1],['4030U','CAS SPK EVOPROMG IPH 17P MUL',2],['4069U','CAS VEL POSIEBOW IPH 17 PNK',1],['4070U','CAS BGL BTFLYGRVE IPH 17 MUL',2],['4072U','CAS CSM ICYBPEARL IPH 17 MUL',1],['4232T','CAS ZAG PCDLYSTDB IPH 16P CLR',1],['4333U','CAS CSM MOPCHECKD IPH17PM BLK',1],['4340U','CAS CSM CRYSTLPVE IPH 17 RED',1],['4368U','CAS NCS HALODRIFT IPH 17P GRY',1],['4585T','CAS UAG PLASMAXTE SMGS25P CLR',2],['4588T','CAS SPK PRESIDMAG SMGS25P CLR',2],['4590T','CAS SPK PRESIDMAG SMGS25 CLR',2],['4595T','CAS OBX DEFNDRPRO SMGS25 BLK',1],['4596T','CAS SPK PRESIDGRP SMGS25P BLK',1],['4597T','CAS OBX DEFNDRPRO SMGS25P BLK',1],['4610T','CAS CSM PELPRTCTR SMGS25P BLK',1],['4991T','CAS LNT COTAGECOR IPH 17P MUL',1],['4573T','SCP BDG PURE3 SMGS25P CLR',2]],
  '501': [['4229T','CAS ZAG CQXSILCNE IPH 16P BLK',3],['4252T','CAS ZAG CQXSILCNE IPH16PM BLK',1],['4282T','CAS BDG ACEPROWHT IPH16PM CLR',3],['4467T','CAS BGL TIDALMAG IPH 16P BLU',1],['4156T','CAS BDG ACEPROWHT IPH 16 CLR',5],['4162T','CAS BDG ACEPROSMK IPH 16 BLK',1],['4175U','CAS UAG PTHFNDASH GLP10XL GRY',1],['4222U','CAS SAM CRBSHIELD SMZFLD7 BLK',1],['4706T','CAS CSM FLMOPEARL IPH 16 MUL',1],['4709T','CAS CSM FLBLNTORT IPH 16 MUL',2],['4712T','CAS CSM FLCONFETI IPH 16 MUL',2],['4880T','CAS SUP MODERN SMZFLD7 CLR',2],['4937T','CAS LNT COTAGECOR IPH17PM MUL',2],['4001U','CAS CSM MOPEARLWH IPH 17P MUL',2],['4072U','CAS CSM ICYBPEARL IPH 17 MUL',1],['4401U','CAS APL BTSRUGGED IPH17PM GRY',1],['4588T','CAS SPK PRESIDMAG SMGS25P CLR',2],['4589T','CAS SPK PRESIDMAG SMGS25U CLR',1],['4590T','CAS SPK PRESIDMAG SMGS25 CLR',1],['4591T','CAS OBX DEFNDRPRO SMGS25U BLK',1],['4592T','CAS SPK PRESIDGRP SMGS25U BLK',1],['4595T','CAS OBX DEFNDRPRO SMGS25 BLK',2],['4596T','CAS SPK PRESIDGRP SMGS25P BLK',1],['4597T','CAS OBX DEFNDRPRO SMGS25P BLK',1],['4610T','CAS CSM PELPRTCTR SMGS25P BLK',2],['4991T','CAS LNT COTAGECOR IPH 17P MUL',1],['4573T','SCP BDG PURE3 SMGS25P CLR',1]],
  '317': []
};

var KP_LIVE = null;
function KP_START() {
  'use strict';
  var NAV = [['today', 'Today'], ['stores', 'Stores'], ['rankings', 'Rankings'], ['needs', 'Needs'], ['atrisk', 'At Risk'], ['streaks', 'Streaks'], ['ops', 'Daily ops'], ['coaching', 'Coachings'], ['bounty', 'UKG'], ['live', 'Live Scores'], ['reps', 'CE Results'], ['gmobile', 'G-Mobile']];
  // Phone tab bar: every section, with short labels.
  var BNAV = [['today', 'Today'], ['stores', 'Stores'], ['rankings', 'Ranks'], ['needs', 'Needs'], ['atrisk', 'Risk'], ['streaks', 'Streaks'], ['ops', 'Ops'], ['coaching', 'Coach'], ['bounty', 'UKG'], ['live', 'Live'], ['reps', 'CE'], ['gmobile', 'G-Mobile']];
  var BICON = {"today": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 15a8 8 0 0 1 16 0\"/><path d=\"M12 15l4-5\"/><circle cx=\"12\" cy=\"15\" r=\"1.4\" fill=\"currentColor\"/></svg>", "stores": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 10l1.5-5h13L20 10\"/><path d=\"M4 10h16v1a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0z\"/><path d=\"M5.5 13v6h13v-6\"/><path d=\"M10 19v-4h4v4\"/></svg>", "rankings": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 21h8\"/><path d=\"M12 17v4\"/><path d=\"M7 4h10v5a5 5 0 0 1-10 0z\"/><path d=\"M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4\"/></svg>", "needs": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><circle cx=\"12\" cy=\"12\" r=\"4.5\"/><circle cx=\"12\" cy=\"12\" r=\"1.2\" fill=\"currentColor\"/></svg>", "streaks": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1.2-3.6 2.3-4.6.2 1.5.9 2.6 2 3.1C11 9 11.2 5.7 12 3z\"/></svg>", "ops": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4.5V3h6v1.5\"/><path d=\"M8.5 11l2 2 4-4\"/><path d=\"M8.5 17h7\"/></svg>", "coaching": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 6h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 3z\"/><path d=\"M17 10h2a1 1 0 0 1 1 1v8l-3-2h-5\"/></svg>", "bounty": "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/></svg>"};
  BICON.atrisk = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4"/><path d="M12 17v.5"/></svg>';
  BICON.gmobile = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  BICON.live = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 21h8M12 18v3"/><circle cx="8" cy="11.5" r="1.6"/><path d="M12 10h5M12 13h3"/></svg>';
  /* Live Scores is its own page (/cin-live/): the view-only Face-Off scoreboard, like Southwest Michigan's. */
  BICON.reps = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 11l2 2 4-4"/></svg>';
  /* CE Results is its own page (/rep-view/): every rep's scorecard, goals and quality. */
  var NAVHREF = { live: '/cin-live/', reps: '/rep-view/?d=cincinnati' };
  var navHref = function (id) { return NAVHREF[id] || '#' + id; };
  var MORE = ['rankings', 'needs', 'streaks', 'bounty', 'live', 'reps', 'gmobile'];
  /* G-Mobile: password-protected links to The Grand Line SharePoint. The password and links live in Supabase and come
     from netlify/functions/gmobile.js only after the password checks out; unlocked for this browser tab only. */
  var GM = { links: null, busy: false, msg: '', token: '' };
  try { sessionStorage.removeItem('gm-links'); GM.token = sessionStorage.getItem('gm-token') || ''; } catch (e) {}
  function gmFetch(body, after) {
    fetch('/.netlify/functions/gmobile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { st: r.status, d: d }; }); })
      .then(function (x) { GM.busy = false;
        if (x.d && x.d.ok) { GM.links = x.d.links || []; GM.token = x.d.token || ''; try { sessionStorage.setItem('gm-token', GM.token); } catch (e) {} }
        else { GM.links = null; GM.token = ''; try { sessionStorage.removeItem('gm-token'); } catch (e) {} if (after) GM.msg = x.st === 401 ? 'Wrong password.' : 'Couldn’t check the password. Try again.'; }
        render(); })
      .catch(function () { GM.busy = false; if (after) GM.msg = 'Couldn’t check the password. Try again.'; render(); });
  }
  function viewGMobile() {
    var head = '<section class="sec"><div class="sechead"><h1 style="font-size:34px">G-Mobile</h1><p>The Grand Line SharePoint</p></div>';
    if (GM.token && !GM.links && !GM.busy) { GM.busy = true; gmFetch({ token: GM.token }, false); }
    if (GM.token && !GM.links) return head + '<p class="lead">Loading…</p></section>';
    if (GM.links) return head + '<div class="gmlist">' + GM.links.map(function (l) {
      var inApp = /^\/(?!\/)/.test(l[1]); // the app's own pages open in this tab, so the unlock carries over
      return '<a class="box gmlink" href="' + esc(l[1]) + '"' + (inApp ? '' : ' target="_blank" rel="noopener"') + '><h3 style="margin:0">' + esc(l[0]) + '</h3><span class="gmgo" aria-hidden="true">' + (inApp ? '→' : '↗') + '</span></a>'; }).join('') +
      '</div><p style="margin-top:14px"><button type="button" class="ghost" id="gmlock">Lock G-Mobile</button></p></section>';
    return head + '<form class="box" id="gmform" style="max-width:420px" autocomplete="off"><label for="gmpw" style="display:block;font-weight:700;margin-bottom:6px">Password</label>' +
      '<input type="password" id="gmpw" style="width:100%;min-height:44px;font-size:16px;padding:8px 12px;border-radius:8px;border:1px solid var(--line,#ccd)" required>' +
      '<button type="submit" style="margin-top:10px;min-height:44px;padding:0 18px"' + (GM.busy ? ' disabled' : '') + '>' + (GM.busy ? 'Checking…' : 'Unlock') + '</button>' +
      (GM.msg ? '<p role="alert" style="color:#b3261e;margin:10px 0 0">' + esc(GM.msg) + '</p>' : '') + '</form></section>';
  }
  function gmWire() {
    var f = document.getElementById('gmform');
    if (f) { var i = document.getElementById('gmpw'); if (i && !GM.busy) i.focus();
      f.addEventListener('submit', function (e) { e.preventDefault(); if (GM.busy) return; GM.busy = true; GM.msg = ''; var pw = i.value; render(); gmFetch({ pw: pw }, true); }); }
    var lk = document.getElementById('gmlock');
    if (lk) lk.addEventListener('click', function () { GM.links = null; GM.token = ''; try { sessionStorage.removeItem('gm-token'); } catch (e) {} render(); });
  }
  var TP = TODAY.split('-'), DAYS_IN_MONTH = new Date(Date.UTC(+TP[0], +TP[1], 0)).getUTCDate(), DAY_OF_MONTH = +TP[2];
  var DLEFT = Math.max(1, DAYS_IN_MONTH - DAY_OF_MONTH + 1); // today through month end
  var dayOf = function (n) { return new Date(Date.UTC(+TP[0], +TP[1] - 1, n, 12)); };
  var MONTH = dayOf(1).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }), MON3 = dayOf(1).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  var wdName = function (n) { return dayOf(n).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }); };
  var H2 = DAY_OF_MONTH > 15; // second coaching half
  var state = { range: 7, tier: 100 };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (v, d) { return '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var n1 = function (v) { return (Math.round(v * 10) / 10).toLocaleString('en-US'); };
  var pct = function (v) { return v == null ? '—' : (v * 100).toFixed(1) + '%'; };
  var md = function (d) { var p = d.split('-'); return (+p[1]) + '/' + (+p[2]); };
  var dow = function (d) { var p = d.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }); };

  /* ---------- data model ---------- */
  // The district's own store order (Lawrenceburg first, as in the original app); fixed, never sorted by results.
  var ORDER = ['401', '502', '501', '319', '1163', '325', '327', '317'].filter(function (s) { return STORES[s]; });
  var rowsBy = {};
  ROWS.forEach(function (r) {
    var o = { d: r[0], s: r[1], guests: r[2], rev: r[3], cr: r[4], opps: r[5], ppv: r[6], ppvcr: r[7], ups: r[8], aia: r[9], green: r[10], aiacr: r[11], accy: r[12], htp: r[13], lateppv: r[14] || 0, latehtp: r[15] || 0 };
    (rowsBy[o.s] = rowsBy[o.s] || []).push(o);
  });
  ORDER.forEach(function (s) { rowsBy[s].sort(function (a, b) { return a.d < b.d ? -1 : 1; }); });
  // After the nightly rollup the day starts at zero until its first real-time pull arrives.
  var todayOf = function (s) {
    var r = rowsBy[s] || [], x = r[r.length - 1];
    return x && x.d === TODAY ? x : { d: TODAY, s: s, guests: 0, rev: 0, cr: 0, opps: 0, ppv: 0, ppvcr: 0, ups: 0, aia: 0, green: 0, aiacr: 0, accy: 0, htp: 0 };
  };
  // KPI: [label, goal index, mtd index, today field, money?]
  var KPI = {
    rev:  ['Revenue', 4, 4, 'rev', true],
    voice:['New voice', 0, 0, 'ppv', false],
    ups:  ['Upgrades', 2, 1, 'ups', false],
    net:  ['Internet', 1, 2, 'aia', false],
    accy: ['Accessories', 3, 3, 'accy', true],
    htp:  ['HTP', 5, 5, 'htp', false]
  };
  function sumStores(fn) { return ORDER.reduce(function (t, s) { return t + fn(s); }, 0); }
  // HTP: the district's goal split evenly across every employee (reps and SMs), so each store's share
  // follows its headcount from the coaching roster. The district goal itself is never shown.
  var HTP_DISTRICT_GOAL = 65; // December
  function heads(s) { var c = COACH[s]; return c && c[1] != null ? c[1] + 1 : null; }
  function htpGoal(s) {
    var total = ORDER.reduce(function (t, x) { return t + (heads(x) || 0); }, 0), h = heads(s);
    return h && total ? HTP_DISTRICT_GOAL * h / total : STORES[s][3][5];
  }
  function goalOf(s, k) { return s ? (k === 'htp' ? htpGoal(s) : STORES[s][3][KPI[k][1]]) : sumStores(function (x) { return goalOf(x, k); }); }
  function mtdBefore(s, k) { return s ? STORES[s][4][KPI[k][2]] : sumStores(function (x) { return mtdBefore(x, k); }); }
  function todayVal(s, k) { return s ? (todayOf(s)[KPI[k][3]] || 0) : sumStores(function (x) { return todayVal(x, k); }); }
  // what today needed at its start (same as the morning Daily Needs)
  function needs(s, k, tomorrow) {
    var g = goalOf(s, k), m = mtdBefore(s, k) + (tomorrow ? todayVal(s, k) : 0), days = tomorrow ? Math.max(1, DLEFT - 1) : DLEFT;
    return [0.9, 1, 1.2].map(function (t) { var x = Math.max(0, g * t - m) / days; return KPI[k][4] ? x : Math.ceil(x - 1e-9); }); // counts round up, like the sheet
  }
  function trending(s, k) { return (mtdBefore(s, k) + todayVal(s, k)) / DAY_OF_MONTH * DAYS_IN_MONTH / goalOf(s, k); }
  function fmt(k, v) { return KPI[k][4] ? money(v) : (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : n1(v)); }
  function orderFor(v, n) {
    if (v >= n[2]) return { t: 'Hit 120%', c: 'hit' };
    if (v >= n[1]) return { t: 'Hit 100%', c: 'hit' };
    if (v >= n[0]) return { t: 'Hit 90%', c: 'slow' };
    return { t: null, c: 'miss' };
  }

  /* ---------- the gauge ---------- */
  // metric icons (line art, colored by context)
  var FLAGS = {
    rev: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M15 9c-.5-1.2-1.6-1.9-3-1.9-1.8 0-3 .9-3 2.2 0 3.2 6.2 1.6 6.2 4.9 0 1.4-1.3 2.4-3.2 2.4-1.6 0-2.8-.7-3.3-1.9M12 5.4v1.7M12 16.9v1.7"/></svg>',
    voice: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="2.5" width="10" height="19" rx="2.2"/><path d="M7.5 18.2h2"/><path d="M19 8.5v7M15.5 12h7"/></svg>',
    ups: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="2.5" width="10" height="19" rx="2.2"/><path d="M7.5 18.2h2"/><path d="M19 18.5V6.5M15.8 9.7 19 6.5l3.2 3.2"/></svg>',
    net: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9.2a13.6 13.6 0 0 1 19 0M5.7 12.6a9 9 0 0 1 12.6 0M9 16a4.3 4.3 0 0 1 6 0"/><circle cx="12" cy="19.3" r="1.1" fill="currentColor"/></svg>',
    accy: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15.5V12a8 8 0 0 1 16 0v3.5"/><rect x="2.8" y="13.8" width="4.4" height="7.2" rx="1.6"/><rect x="16.8" y="13.8" width="4.4" height="7.2" rx="1.6"/></svg>',
    htp: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 19.8 5.4v5.9c0 4.9-3.3 8.5-7.8 10.2-4.5-1.7-7.8-5.3-7.8-10.2V5.4z"/><path d="m8.6 12.1 2.4 2.4 4.5-4.7"/></svg>'
  };
  function P(r, a) { var t = a * Math.PI / 180; return [160 + r * Math.cos(t), 160 - r * Math.sin(t)]; }
  function ang(p) { return 180 - Math.min(Math.max(p, 0), 140) / 140 * 180; }
  function arc(a0, a1, col) { var x = P(111, a0), y = P(111, a1); return '<path d="M ' + x[0].toFixed(1) + ' ' + x[1].toFixed(1) + ' A 111 111 0 0 1 ' + y[0].toFixed(1) + ' ' + y[1].toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="34"/>'; }
  function gauge(k, s) {
    var v = todayVal(s, k), n = needs(s, k), p100 = n[1] || 1;
    var a90 = ang(n[0] / p100 * 100), a100 = ang(100), a120 = ang(n[2] / p100 * 100), av = ang(v / p100 * 100);
    var o = orderFor(v, n), status = (n[1] > 0 ? (v / n[1] * 100).toFixed(1) : '0.0') + '% of today’s need. ' +
      (v < n[0] ? fmt(k, n[0] - v) + ' short of 90%' : v < n[1] ? fmt(k, n[1] - v) + ' more = 100%' : v < n[2] ? fmt(k, n[2] - v) + ' more = 120%' : 'Past 120%');
    var i0 = P(84, av), i1 = P(130, av), tl = P(136, av - 4), tr = P(136, av + 4), svg = '<svg viewBox="-8 0 336 176" width="100%" role="img" aria-label="' + esc(KPI[k][0] + ': ' + fmt(k, v) + ' of ' + fmt(k, n[1]) + ' needed. ' + status) + '">' +
      arc(180, a90, '#2C4870') + arc(a90, a100, '#F2B705') + arc(a100, a120, '#3FA66B') + arc(a120, 0, '#7FD3A2') +
      '<circle cx="160" cy="160" r="86" fill="#0D1F3A"/>';
    [[a90, '90'], [a100, '100'], [a120, '120']].filter(function (t, i, all) { return !all.slice(i + 1).some(function (u) { return Math.abs(u[0] - t[0]) < 10; }); }).forEach(function (t) { var q = P(146, t[0]); svg += '<text x="' + Math.min(q[0], 306).toFixed(1) + '" y="' + (q[1] + 4).toFixed(1) + '" text-anchor="middle" fill="#B9C6D6" font-family="Public Sans, sans-serif" font-size="11" font-weight="700">' + t[1] + '</text>'; });
    svg += '<g class="needle" style="--from:' + (av - 180).toFixed(0) + 'deg"><line x1="' + i0[0].toFixed(1) + '" y1="' + i0[1].toFixed(1) + '" x2="' + i1[0].toFixed(1) + '" y2="' + i1[1].toFixed(1) + '" stroke="#0D1F3A" stroke-width="9" stroke-linecap="round"/>' +
      '<line x1="' + i0[0].toFixed(1) + '" y1="' + i0[1].toFixed(1) + '" x2="' + i1[0].toFixed(1) + '" y2="' + i1[1].toFixed(1) + '" stroke="#F2B705" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M ' + i1[0].toFixed(1) + ' ' + i1[1].toFixed(1) + ' L ' + tl[0].toFixed(1) + ' ' + tl[1].toFixed(1) + ' L ' + tr[0].toFixed(1) + ' ' + tr[1].toFixed(1) + ' Z" fill="#F2B705"/></g>' +
      '<text x="160" y="134" text-anchor="middle" fill="#E8EDE9" font-family="Big Shoulders Display, sans-serif" font-weight="800" font-size="' + (fmt(k, v).length > 6 ? 38 : 46) + '">' + esc(fmt(k, v)) + '</text>' +
      '<text x="160" y="155" text-anchor="middle" fill="#B9C6D6" font-family="Public Sans, sans-serif" font-size="13">of ' + esc(fmt(k, n[1])) + ' needed</text></svg>';
    return '<section class="gcard" aria-label="' + esc(KPI[k][0]) + '"><div class="ghead">' + FLAGS[k] + '<h3>' + KPI[k][0] + '</h3></div>' + svg +
      '<span class="status st-' + o.c + '">' + esc(status) + '</span><span class="needs">90 / 100 / 120%: ' + n.map(function (x) { return fmt(k, x); }).join(' / ') + '</span></section>';
  }
  function monthBars(s) {
    return '<div class="mtg">' + ['rev', 'voice', 'ups', 'net', 'accy', 'htp'].map(function (k) {
      var t = trending(s, k), w = Math.min(100, t / 1.2 * 100);
      return '<div class="mrow"><div class="top"><b>' + KPI[k][0] + '</b><span class="num" style="font-size:22px;color:' + (t >= 0.9 ? 'var(--hit)' : 'var(--miss)') + '">' + (t * 100).toFixed(1) + '%</span></div>' +
        '<div class="track"><div class="fill" style="width:' + w.toFixed(1) + '%;background:' + (t >= 0.9 ? 'var(--hit)' : 'var(--miss)') + '"></div><div class="tick" style="left:75%"></div><div class="tick" style="left:83.3%"></div></div>' +
        '<span class="small muted">' + (k === 'htp' ? fmt(k, mtdBefore(s, k) + todayVal(s, k)) + ' sold' : fmt(k, mtdBefore(s, k) + todayVal(s, k)) + ' of ' + fmt(k, goalOf(s, k))) + '</span></div>';
    }).join('') + '</div>';
  }

  /* ---------- views ---------- */
  function viewToday() {
    var fleet = ORDER.slice().sort(function (a, b) { return todayVal(b, 'rev') - todayVal(a, 'rev'); }).map(function (s) {
      var v = todayVal(s, 'rev'), n = needs(s, 'rev'), o = orderFor(v, n), w = Math.min(100, v / n[2] * 100);
      var txt = (n[1] > 0 ? (v / n[1] * 100).toFixed(1) : '0.0') + '%' + (v < n[0] ? ', ' + money(n[0] - v) + ' short of 90%' : v < n[1] ? ', ' + money(n[1] - v) + ' to 100%' : '');
      return '<a class="frow" href="#store-' + s + '"><span class="who"><b>' + esc(STORES[s][0]) + '</b><span class="small muted">' + esc(STORES[s][1]) + '</span></span>' +
        '<span class="bar"><span class="track" style="display:block"><span class="fill" style="display:block;width:' + w.toFixed(1) + '%;background:var(--' + (o.c === 'miss' ? 'miss' : o.c === 'slow' ? 'signal' : 'hit') + ')"></span><span class="tick" style="left:75%"></span><span class="tick" style="left:83.3%"></span></span>' +
        '<span class="ord c-' + o.c + '">' + esc(txt) + '</span></span><span class="rev num">' + money(v) + '</span></a>';
    }).join('');
    var made = ORDER.filter(function (s) { return todayVal(s, 'rev') >= needs(s, 'rev')[0]; }).length;
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">Today against the district’s needs</h1><p>' + (DLEFT - 1) + ' days left in ' + MONTH + ' after today</p></div>' +
      distCR() +
      '<div class="gauges">' + gauge('rev') + gauge('voice') + gauge('ups') + gauge('net') + gauge('accy') + '</div>' +
      '<p class="also">Also today: protection (HTP) ' + sumStores(function (s) { return todayOf(s).htp; }) + ' sold.</p></section>' +
      '<section class="sec"><div class="sechead"><h2>On track for the month</h2><p>Where ' + MONTH + ' lands at this rate. Standard is 90%.</p></div>' + monthBars(null) + '</section>' +
      '<section class="sec fleetwrap' + (state.fleetOpen ? ' open' : '') + '"><div class="sechead"><h2>The fleet</h2><p>' + made + ' of 8 stores made at least 90% of their revenue need</p></div>' +
      '<button type="button" class="fleetbtn" id="fleetbtn" aria-expanded="' + !!state.fleetOpen + '">' + (state.fleetOpen ? 'Hide stores' : 'Show all stores') + '</button>' +
      '<div class="fleetbody"><div class="fleet">' + fleet + '</div>' +
      '<p class="note">Each bar runs to 120% of that store’s own revenue need for the day, with marks at 90% and 100%.</p></div></section>';
  }

  function soldChips(s) {
    var t = todayOf(s);
    return '<span class="chips">' + [['ppv', 'Voice'], ['aia', 'AIA'], ['htp', 'HTP']].map(function (x) {
      return '<span class="chip ' + (t[x[0]] >= 1 ? 'c-hit' : 'c-miss') + '">' + x[1] + ' ' + t[x[0]] + '</span>';
    }).join('') + '</span>';
  }
  function viewStores() {
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">Stores</h1><p>Today’s revenue and where each store’s month is headed</p></div><div class="cards">' +
      ORDER.map(function (s) {
        var t = trending(s, 'rev');
        return '<a class="scard" href="#store-' + s + '"><span><span class="name">' + esc(STORES[s][0]) + '</span><span class="small muted" style="display:block;margin-top:4px">' + esc(STORES[s][1]) + '</span></span>' +
          '<span style="display:flex;justify-content:space-between;align-items:baseline"><span><span class="num" style="font-size:28px">' + money(todayVal(s, 'rev')) + '</span><span class="small muted"> today</span></span>' +
          '<span class="small" style="font-weight:700;color:' + (t >= 0.9 ? 'var(--hit)' : 'var(--miss)') + '">' + (t * 100).toFixed(0) + '% month</span></span>' + soldChips(s) + '</a>';
      }).join('') + '</div></section>';
  }

  // Days a store was closed, set by Gil. 'YYYY-MM-DD': 'all' for every store, or a list of store numbers.
  var CLOSED = { '2026-12-25': 'all' }; // Christmas Day: every store closed
  function isClosed(s, d) { var c = CLOSED[d]; return c === 'all' || (Array.isArray(c) && c.indexOf(s) >= 0); }
  // Sold that day, counting sales that posted after the end-of-day report.
  function soldOn(r, k) { return r[k] >= 1 || (k === 'ppv' && r.lateppv > 0) || (k === 'htp' && r.latehtp > 0); }
  // Days after the store's last official actuals are still pending: a 0 there may be a late posting.
  function confirmedThru(s) { var t = STORES[s][6]; if (t) return t; var p = TODAY.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]) - 864e5).toISOString().slice(0, 10); }
  function streaksFor(s) {
    // A $0 day still counts as an open day. Only days listed in CLOSED are skipped.
    var rows = rowsBy[s].filter(function (r) { return !isClosed(s, r.d); }), month = TODAY.slice(0, 7);
    var out = {};
    ['ppv', 'aia', 'htp'].forEach(function (k) {
      var cur = 0, since = null, i = rows.length - 1;
      var thru = confirmedThru(s);
      while (i >= 0 && rows[i].d > thru && !soldOn(rows[i], k)) i--; // pending zeros don't break a streak yet
      for (; i >= 0; i--) { if (soldOn(rows[i], k)) { cur++; since = rows[i].d; } else break; }
      var best = 0, run = 0;
      rows.forEach(function (r) { if (r.d.slice(0, 7) !== month) return; if (soldOn(r, k)) { run++; best = Math.max(best, run); } else run = 0; });
      out[k] = { cur: cur, since: since, best: Math.max(best, cur) };
    });
    var bd = null; rows.forEach(function (r) { if (r.d.slice(0, 7) === month && (!bd || r.rev > bd.rev)) bd = r; });
    out.best = bd;
    return out;
  }

  // PPV CR and AIA CR for one day, with how many more sales reach 4% and 10%
  function crStats(t) {
    var ppvNeed = Math.max(0, Math.ceil(0.04 * t.guests - 1e-9) - t.ppv), aiaNeed = t.green ? Math.max(0, Math.ceil(0.10 * t.green - 1e-9) - t.aia) : null;
    var ppvCR = t.guests ? t.ppv / t.guests : 0, aiaCR = t.green ? t.aia / t.green : null;
    var tile = function (big, cls, label) { return '<div><div class="num ' + cls + '">' + big + '</div><span>' + label + '</span></div>'; };
    var gap = function (n, unit) { return n === 0 ? 'Hit' : '+' + n + ' ' + unit; };
    return '<div class="stats cr">' +
      tile(pct(ppvCR), ppvCR >= 0.04 - 1e-9 ? 'up' : 'down', 'PPV CR (' + t.ppv + ' of ' + t.guests + ' guests)') +
      tile(gap(ppvNeed, 'PPV'), ppvNeed ? 'down' : 'up', 'gap to 4% PPV CR') +
      tile(aiaCR == null ? '—' : pct(aiaCR), aiaCR == null ? '' : aiaCR >= 0.10 - 1e-9 ? 'up' : 'down', 'AIA CR (' + t.aia + ' of ' + t.green + ' AIA green)') +
      tile(aiaNeed == null ? '—' : gap(aiaNeed, 'AIA'), aiaNeed == null ? '' : aiaNeed ? 'down' : 'up', aiaNeed == null ? 'no AIA green today' : 'gap to 10% AIA CR') +
      '</div>';
  }
  // District totals for today, with the same close rates and gaps as each store's header.
  function distCR() {
    var t = { rev: 0, guests: 0, opps: 0, ppv: 0, aia: 0, green: 0 };
    ORDER.forEach(function (s) { var r = todayOf(s); Object.keys(t).forEach(function (k) { t[k] += r[k] || 0; }); });
    t.cr = t.guests ? t.opps / t.guests : 0;
    return '<div class="shead dcr"><div class="stats"><div><div class="num">' + money(t.rev) + '</div><span>district revenue today</span></div><div><div class="num">' + t.guests + '</div><span>guests</span></div><div><div class="num">' + pct(t.cr) + '</div><span>total close rate</span></div></div>' + crStats(t) + '</div>';
  }
  function viewStore(s) {
    if (!STORES[s]) return viewStores();
    var t = todayOf(s), rows = rowsBy[s], shown = rows.slice(-state.range).reverse(), max = Math.max.apply(null, rows.map(function (r) { return r.rev; }));
    var cnt = function (v, late) { return '<span class="' + (v >= 1 || late ? 'g' : 'rd') + '">' + v + (late ? '<small class="late" title="Posted after the end-of-day report"> +' + (late === true ? '' : late) + 'late</small>' : '') + '</span>'; };
    var rate = function (v, min) { return v == null ? '<span class="muted">—</span>' : '<span class="' + (v >= min - 1e-9 ? 'g' : 'rd') + '">' + pct(v) + '</span>'; };
    var sum = function (f) { return shown.reduce(function (a, r) { return a + (r[f] || 0); }, 0); };
    var G = sum('guests'), green = sum('green');
    var table = '<div class="tbl"><div class="grid" role="table" aria-label="Daily results">' +
      '<div class="r h" role="row"><span>Day</span><span>Guests</span><span>Revenue</span><span>Close rate</span><span>PPV</span><span>PPV CR</span><span>Ups</span><span>AIA</span><span>AIA CR</span><span>Accy sale</span><span>HTP</span></div>' +
      shown.map(function (r) {
        return '<div class="r" role="row"' + (r.d === TODAY ? ' style="font-weight:700"' : '') + '><span>' + (r.d === TODAY ? 'Today' : dow(r.d) + ' ' + md(r.d)) + '</span><span>' + r.guests + '</span><span>' + money(r.rev) + '</span><span>' + pct(r.cr) +
          '</span><span>' + cnt(r.ppv, r.lateppv ? true : 0) + '</span><span>' + rate(r.ppvcr, 0.04) + '</span><span>' + r.ups + '</span><span>' + cnt(r.aia) + '</span><span>' + rate(r.green ? r.aiacr : null, 0.10) + '</span><span>' + money(r.accy) + '</span><span>' + cnt(r.htp, r.latehtp ? r.latehtp + ' ' : 0) + '</span></div>';
      }).join('') +
      '<div class="r tot" role="row"><span>' + shown.length + ' days</span><span>' + G + '</span><span>' + money(sum('rev')) + '</span><span>' + pct(G ? sum('opps') / G : 0) + '</span><span>' + cnt(sum('ppv')) + '</span><span>' + rate(G ? sum('ppv') / G : 0, 0.04) +
      '</span><span>' + sum('ups') + '</span><span>' + cnt(sum('aia')) + '</span><span>' + rate(green ? sum('aia') / green : null, 0.10) + '</span><span>' + money(sum('accy')) + '</span><span>' + cnt(sum('htp')) + '</span></div></div></div>';
    var bars = rows.map(function (r, i) { var inR = rows.length - i <= state.range; return '<span class="' + (r.d === TODAY ? 'now' : inR ? '' : 'off') + '" style="height:' + Math.max(3, r.rev / max * 100).toFixed(1) + '%" title="' + esc(dow(r.d) + ' ' + md(r.d) + ': ' + money(r.rev)) + '"></span>'; }).join('');
    var st = streaksFor(s), sl = function (k, label) { var x = st[k]; return x.cur ? label + ' ' + x.cur + (x.cur === 1 ? ' day' : ' days') + ' running (since ' + md(x.since) + ')' : null; };
    var streakLine = [sl('ppv', 'New voice'), sl('aia', 'AIA'), sl('htp', 'Protection')].filter(Boolean).join('. ') || 'No streak going right now';
    return '<section class="shead" style="background:var(--navy);color:var(--onnavy);margin:-30px calc(50% - 50vw) 0;padding:6px max(20px, calc(50vw - 570px)) 24px;border-bottom:6px solid var(--signal)">' +
      '<a class="back" href="#stores"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>All stores</a>' +
      '<h1>' + esc(STORES[s][0]) + '</h1><div style="margin-top:6px">' + esc(STORES[s][1]) + ', store manager</div><div class="small" style="color:var(--onnavy2)">' + esc(STORES[s][2]) + '</div>' +
      '<div class="stats"><div><div class="num">' + money(t.rev) + '</div><span>revenue today</span></div><div><div class="num">' + t.guests + '</div><span>guests</span></div><div><div class="num">' + pct(t.cr) + '</div><span>total close rate</span></div></div>' + crStats(t) + '</section>' +
      '<section class="sec" style="margin-top:26px"><div class="sechead"><h2>Today against its needs</h2><p>' + esc(streakLine) + '</p></div><div class="gauges">' + gauge('rev', s) + gauge('voice', s) + gauge('ups', s) + gauge('net', s) + gauge('accy', s) + '</div></section>' +
      '<section class="sec"><div class="sechead"><h2>On track for the month</h2><p>Standard is 90%</p></div>' + monthBars(s) + '</section>' +
      '<section class="sec"><div class="sechead"><h2>History</h2><p>Best revenue day this month: ' + (st.best ? money(st.best.rev) + ', ' + dow(st.best.d) + ' ' + md(st.best.d) : '—') + '</p></div><div class="hist">' +
      '<div class="bars" role="img" aria-label="Daily revenue, last 30 days">' + bars + '</div><div class="hcap"><span>' + md(rows[0].d) + '</span><span>Daily revenue</span><span>Today</span></div>' +
      '<div class="rangebar"><span class="small muted">PPV, AIA and HTP turn green at 1 or more. PPV CR at 4%, AIA CR at 10%.</span><label class="small" style="display:flex;align-items:center;gap:8px"><span class="muted">Show</span><select id="range">' +
      [[7, 'Last 7 days'], [14, 'Last 2 weeks'], [30, 'Last 30 days']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === state.range ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div>' + table + '</div></section>' + storeOpsPeople(s);
  }

  function viewRankings() {
    var cats = [['New lines', 'ppv', 0], ['Upgrades', 'ups', 0], ['Total close rate', 'cr', 1], ['PPV close rate', 'ppvcr', 1], ['Revenue', 'rev', 2], ['AIA close rate', 'aiacr', 1], ['Internet', 'aia', 0], ['Accessories', 'accy', 2], ['Protection', 'htp', 0]];
    var cards = cats.map(function (c) {
      var list = ORDER.map(function (s) { return { s: s, v: todayOf(s)[c[1]] || 0 }; }).filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; });
      if (!list.length) return '';
      var rows = [], rank = 0, prev = null;
      list.forEach(function (x, i) { if (x.v !== prev) { rank = i + 1; prev = x.v; } if (rank <= 3) rows.push({ rank: rank, x: x }); });
      var f = function (v) { return c[2] === 1 ? pct(v) : c[2] === 2 ? money(v) : v; };
      return '<div class="t3"><h3>' + c[0] + '</h3><ol>' + rows.map(function (r) {
        return '<li><span class="medal' + (r.rank === 1 ? ' m1' : '') + '">' + r.rank + '</span><span><b>' + esc(STORES[r.x.s][0]) + '</b><span class="small muted"> ' + esc(STORES[r.x.s][1]) + '</span></span><span class="num" style="font-size:20px">' + f(r.x.v) + '</span></li>';
      }).join('') + '</ol></div>';
    }).join('');
    // Top Store Score (Gil, Dec 19): Voice 30%, Internet/AIA 25%, Revenue 20%, Upgrade/Data 10% (each metric's
    // month-end pace to goal) and Accy per opp 15% (month-to-date accessory sale price per opp against $55).
    var W = [['voice', 'Voice', 0.30], ['net', 'Internet/AIA', 0.25], ['rev', 'Revenue', 0.20], ['ups', 'Upgrade/Data', 0.10], ['accyopp', 'Accy/opp', 0.15]];
    var WSUM = 1, AO_GOAL = 55, mon = TODAY.slice(0, 7);
    var accyOpp = function (s) { var o = 0, a = 0; (rowsBy[s] || []).forEach(function (r) { if (r.d.slice(0, 7) === mon) { o += +r.opps || 0; a += +r.accy || 0; } }); return o ? a / o : 0; };
    var belt = ORDER.map(function (s) { var parts = W.map(function (w) { var ao = w[0] === 'accyopp' ? accyOpp(s) : null, t = ao != null ? ao / AO_GOAL : trending(s, w[0]); return { k: w[0], l: w[1], w: w[2], t: t, ao: ao, pts: t * w[2] / WSUM }; });
      return { s: s, parts: parts, score: parts.reduce(function (x, p) { return x + p.pts; }, 0) }; }).sort(function (a, b) { return b.score - a.score; });
    var col = function (t) { return t >= 0.9 ? '#7FD3A2' : '#FF9A90'; };
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">Top store belt</h1><p>Top Store Score: each metric’s pace to goal, weighted. Tap a store for its breakdown.</p></div><div class="belt">' +
      belt.map(function (b, i) { return '<details class="bd"' + (i === 0 ? ' data-first' : '') + '><summary class="brow"><span class="rk">' + (i + 1) + '</span><span><b>' + esc(STORES[b.s][0]) + (i === 0 ? ' <span class="btag">Belt</span>' : '') + '</b><span class="small" style="display:block;color:var(--onnavy2)">' + esc(STORES[b.s][1]) + '</span></span>' +
        '<span class="btrack"><span class="fill" style="display:block;width:' + Math.min(100, b.score / 1.6 * 100).toFixed(1) + '%;background:' + col(b.score) + '"></span></span><span class="pct">' + (b.score * 100).toFixed(1) + '%</span></summary>' +
        '<div class="bbreak">' + b.parts.map(function (p) { return '<div><span>' + p.l + ' <i>' + Math.round(p.w * 100) + '%</i></span><b style="color:' + col(p.t) + '">' + (p.ao != null ? money(p.ao, 2) : (p.t * 100).toFixed(1) + '%') + '</b><small>' + (p.pts * 100).toFixed(1) + ' pts</small></div>'; }).join('') + '</div></details>'; }).join('') +
      '</div><p class="note">Weights: Voice 30%, Internet/AIA 25%, Revenue 20%, Upgrade/Data 10%, Accy per opp 15% (against a $55/opp goal). Voice, Internet, Revenue and Upgrade are where the month lands at its current pace, against its goal.</p></section>' +
      '<section class="sec"><div class="sechead"><h2>Top 3 today</h2><p>Zeros don’t count. Ties share a place.</p></div><div class="top3">' + cards + '</div></section>';
  }

  /* Needs: one card per store, like the original app. Each metric shows today against today's need at the
     picked tier (bar, met check), and what tomorrow needs to stay on course. */
  var CHEST = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 10a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v1H3z" fill="#F2B705" stroke="#8A6400" stroke-width="1.2"/><rect x="3" y="11" width="18" height="8" rx="1.5" fill="#C98F00" stroke="#8A6400" stroke-width="1.2"/><rect x="10.5" y="9.5" width="3" height="4" rx=".8" fill="#12284A"/></svg>';
  function viewNeeds() {
    var ti = state.tier === 90 ? 0 : state.tier === 100 ? 1 : 2, ks = ['rev', 'voice', 'ups', 'net', 'accy', 'htp'];
    var tom = DAY_OF_MONTH < DAYS_IN_MONTH ? DAY_OF_MONTH + 1 : null, tomName = tom ? wdName(tom) : '';
    var card = function (s) {
      var rows = ks.map(function (k) {
        var a = todayVal(s, k), n = needs(s, k)[ti], n90 = needs(s, k)[0], t = needs(s, k, true)[ti];
        var met = n <= 0 || a >= n, p = met ? 100 : (n > 0 ? a / n * 100 : 0), c = met ? 'g' : p >= 50 ? 'y' : 'r';
        return { met90: n90 <= 0 || a >= n90, html: '<div class="nrow"><span class="nl">' + FLAGS[k] + KPI[k][0] + '</span>' +
          '<span class="nv">' + (met ? '<span class="nmet">' + IC.ok + 'Met</span> ' + fmt(k, a) : '<b>' + fmt(k, a) + '</b> of ' + fmt(k, n)) + '</span>' +
          (tom ? '<span class="nt"><small>' + esc(tomName.slice(0, 3)) + '</small><b>' + fmt(k, t) + '</b></span>' : '<span></span>') +
          '<span class="nbar b-' + c + '"><i style="width:' + Math.max(2, Math.min(100, p)).toFixed(0) + '%"></i></span></div>' };
      });
      var all90 = rows.every(function (r) { return r.met90; }), metN = rows.filter(function (r) { return /nmet/.test(r.html); }).length;
      return '<div class="ncard' + (s ? '' : ' dist') + '"><div class="nh"><span><b>' + (s ? esc(SN(s)) : 'District total') + '</b><small>' + (s ? esc(STORES[s][1]) : 'All 8 stores') + '</small></span>' +
        '<span class="nmeta">' + (all90 ? '<span class="nchest" title="Every 90% need met today">' + CHEST + '</span>' : '') + '<span class="ncount">' + metN + '/' + ks.length + ' met</span></span></div>' + rows.map(function (r) { return r.html; }).join('') + '</div>';
    };
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">Daily needs by store</h1><p>' + (tom ? 'Today against today’s need, and what ' + tomName + ' needs at ' + state.tier + '%' : 'Today against today’s need at ' + state.tier + '%') + '</p></div>' +
      '<div class="ntop"><div class="seg" role="group" aria-label="Pay tier">' + [90, 100, 120].map(function (t) { return '<button type="button" data-tier="' + t + '" aria-pressed="' + (t === state.tier) + '">' + t + '%</button>'; }).join('') + '</div>' +
      '<div class="legend"><span>' + CHEST + 'Every 90% need met today</span><span><i class="lg g"></i>Met</span><span><i class="lg y"></i>Halfway or more</span><span><i class="lg r"></i>Under halfway</span></div></div>' +
      '<div class="ncards">' + card(null) + ORDER.map(card).join('') + '</div>' +
      '<p class="note">Today’s need = (monthly goal × tier − month to date before today) ÷ ' + DLEFT + ' days left, counting today.' + (tom ? ' ' + tomName + '’s need also counts today’s sales, over ' + Math.max(1, DLEFT - 1) + ' days.' : '') + '</p></section>';
  }

  function viewStreaks() {
    var daysSince = function (d) { var a = TODAY.split('-'), b = d.split('-'); return Math.round((Date.UTC(+a[0], +a[1] - 1, +a[2]) - Date.UTC(+b[0], +b[1] - 1, +b[2])) / 864e5); };
    var dcards = [['New voice', 0, 'voice'], ['AIA', 1, 'net'], ['Protection (HTP)', 2, 'htp']].map(function (k) {
      // Count only through the last confirmed day; a 0 after that is pending until the morning actuals.
      var list = ORDER.map(function (s) {
        // Pending days sit strictly between the confirmed day and today; when actuals cover yesterday there are none.
        var d = STORES[s][5][k[1]], thru = confirmedThru(s), pd = Math.max(0, daysSince(thru) - 1), pend = d < TODAY && pd > 0;
        return { s: s, d: d, pend: pend, n: d >= TODAY ? 0 : Math.max(0, daysSince(d) - pd) };
      }).sort(function (a, b) { return b.n - a.n; });
      var sold = list.filter(function (x) { return x.d >= TODAY; }).length, w = list[0];
      return '<div class="dcard"><div class="ghead" style="display:flex;gap:10px;align-items:center">' + FLAGS[k[2]] + '<h3 style="font-size:22px">' + k[0] + '</h3></div>' +
        '<div class="big"><span class="num">' + w.n + '</span><span class="small">' + (w.n ? (w.n === 1 ? 'day' : 'days') + ', longest: <b>' + esc(STORES[w.s][0]) + '</b>' : sold === list.length ? 'every store sold today' : 'no confirmed misses') + '</span></div><div class="small muted" style="margin-bottom:6px">' + sold + ' of 8 sold today</div>' +
        list.map(function (x) { return '<div class="drow"><span>' + esc(STORES[x.s][0]) + ' <span class="muted small">last ' + md(x.d) + '</span></span><span class="pill ' + (x.d >= TODAY ? 'p-g' : x.n < 3 ? 'p-y' : 'p-r') + '">' + (x.d >= TODAY ? 'Today' : x.n === 0 ? 'Pending' : x.n + (x.n === 1 ? ' day' : ' days') + (x.pend ? ' + pending' : '')) + '</span></div>'; }).join('') + '</div>';
    }).join('');
    var data = ORDER.map(function (s) { return { s: s, st: streaksFor(s) }; });
    var top = {}; ['ppv', 'aia', 'htp'].forEach(function (k) { top[k] = Math.max.apply(null, data.map(function (x) { return x.st[k].cur; })); });
    data.sort(function (a, b) { return (b.st.ppv.cur + b.st.aia.cur + b.st.htp.cur) - (a.st.ppv.cur + a.st.aia.cur + a.st.htp.cur); });
    var c = function (x, k) { var v = x.st[k]; return '<span class="' + (v.cur && v.cur === top[k] ? 'lead' : '') + '"><b>' + (v.cur ? v.cur : '—') + '</b>' + (v.cur ? '<small>since ' + md(v.since) + '</small>' : '') + '<small>best ' + v.best + ' this month</small></span>'; };
    var table = '<div class="fleet tbl"><div class="sgrid" role="table" aria-label="Streaks"><div class="r h" role="row"><span>Store</span><span>Voice streak</span><span>AIA streak</span><span>HTP streak</span><span>Best day</span></div>' +
      data.map(function (x) { return '<div class="r" role="row"><span><b style="font-family:var(--body);font-size:15px">' + esc(STORES[x.s][0]) + '</b><small>' + esc(STORES[x.s][1]) + '</small></span>' + c(x, 'ppv') + c(x, 'aia') + c(x, 'htp') +
        '<span><b>' + (x.st.best ? money(x.st.best.rev) : '—') + '</b><small>' + (x.st.best ? dow(x.st.best.d) + ' ' + md(x.st.best.d) : '') + '</small></span></div>'; }).join('') + '</div></div>';
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">Days since sold</h1><p>Longest drought first</p></div><div class="ds">' + dcards + '</div></section>' +
      '<section class="sec"><div class="sechead"><h2>Streaks and best days</h2><p>Days in a row with at least one sale, counting sales that posted late. A day with no sales breaks the streak once the next morning’s numbers confirm it. Gold leads the district.</p></div>' + table + '</section>';
  }

  /* ---------- daily ops review ---------- */
  var SN = function (s) { return STORES[s] ? STORES[s][0] : s; };
  function scanClass(v) { var u = String(v).toUpperCase(); if (u === 'COUNTED' || u === 'ADJUSTED') return 'ok'; if (u === 'COUNTING' || u === 'CANCELLED' || u === 'ADJUSTMENT PENDING') return 'warn'; return 'bad'; }
  function strip(cls, titles, label) {
    return '<span class="strip" role="img" aria-label="' + esc(label) + '">' + cls.map(function (c, i) { return '<span class="dot d-' + c + '" title="' + esc(titles[i]) + '"></span>'; }).join('') + '</span>';
  }
  function dayLabel(d) { return dow(d) + ' ' + md(d); }
  function scanStrip(s) {
    var v = OPS_SCANS[s] || [], c = v.map(scanClass), bad = c.filter(function (x) { return x === 'bad'; }).length;
    return strip(c, v.map(function (x, i) { return dayLabel(OPS_DATES[i]) + ': ' + x; }), 'Device scans, last ' + OPS_DATES.length + ' days: ' + (bad ? bad + ' with a problem' : 'no problems'));
  }
  function closeStrip(s) {
    var v = OPS_CLOSE[s] || [], miss = v.filter(function (x) { return !x; }).length;
    return strip(v.map(function (x) { return x ? 'ok' : 'bad'; }), v.map(function (x, i) { return dayLabel(OPS_DATES[i]) + ': ' + (x ? 'done' : 'not done'); }), 'Closing checklist, last ' + OPS_DATES.length + ' days: ' + (miss ? miss + ' missed' : 'done every day'));
  }
  function openItems(s) {
    var n = 0; ['facilities', 'shrink', 'nonsell', 'hyla', 'eol'].forEach(function (k) { n += OPS_ITEMS[k].filter(function (x) { return x[0] === s; }).length; });
    return n + (OPS_COUNT[s] ? 1 : 0);
  }
  function itemBox(title, lead, rows, right) {
    return '<div class="box"><h3><span>' + esc(title) + '</span><span class="num">' + esc(right) + '</span></h3><p class="lead">' + esc(lead) + '</p>' + rows.join('') + '</div>';
  }
  function itemRow(main, val, sub) { return '<div class="item"><span>' + main + '</span><b>' + esc(val) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>'; }
  function obsoleteSection() {
    var tot = ORDER.reduce(function (t, s) { return t + OPS_OBSOLETE[s]; }, 0), max = Math.max.apply(null, ORDER.map(function (s) { return OPS_OBSOLETE[s]; }));
    var stores = ORDER.slice().sort(function (a, b) { return OPS_OBSOLETE[b] - OPS_OBSOLETE[a]; });
    var cat = function (d) { return /^SCP/.test(d) ? 'Screen protector' : /^CHR/.test(d) ? 'Charger' : /^CAB/.test(d) ? 'Cable' : 'Case'; };
    var list = stores.map(function (s) {
      var it = (OPS_OBS_ITEMS[s] || []).slice().sort(function (a, b) { return b[2] - a[2] || a[1].localeCompare(b[1]); }), n = OPS_OBSOLETE[s];
      if (!n) return '<div class="obs none"><span><b>' + esc(SN(s)) + '</b><span class="small muted"> ' + esc(STORES[s][1]) + '</span></span><span class="okv">None on hand</span></div>';
      return '<details class="obs"><summary><span><b>' + esc(SN(s)) + '</b><span class="small muted"> ' + esc(STORES[s][1]) + '</span></span>' +
        '<span class="obar"><span style="width:' + (n / max * 100).toFixed(1) + '%"></span></span><span class="num">' + n + '</span><span class="small muted">' + it.length + ' SKUs</span></summary>' +
        '<div class="tbl"><div class="ogrid" role="table" aria-label="' + esc(SN(s)) + ' obsolete accessories"><div class="r h" role="row"><span>SKU</span><span>Item</span><span>Type</span><span>On hand</span></div>' +
        it.map(function (x) { return '<div class="r" role="row"><span class="sku">' + esc(x[0]) + '</span><span>' + esc(x[1]) + '</span><span class="muted">' + cat(x[1]) + '</span><span><b>' + x[2] + '</b></span></div>'; }).join('') + '</div></div></details>';
    }).join('');
    var bySku = {}; ORDER.forEach(function (s) { (OPS_OBS_ITEMS[s] || []).forEach(function (x) { var k = x[0]; bySku[k] = bySku[k] || { d: x[1], q: 0, st: 0 }; bySku[k].q += x[2]; bySku[k].st++; }); });
    var common = Object.keys(bySku).sort(function (a, b) { return bySku[b].st - bySku[a].st || bySku[b].q - bySku[a].q; }).slice(0, 6);
    return '<section class="sec"><div class="sechead"><h2>Obsolete accessories</h2><p>' + tot + ' units on hand across the district. Tap a store for its SKUs.</p></div>' +
      '<div class="fleet">' + list + '</div>' +
      '<p class="note"><b>To send them back:</b> create an OPUS transfer out, choose Store to RL Warehouse Transfer, reason NSR (non-serialized sellable return), write “Obsolete” in the comment, then add each SKU and quantity.</p>' +
      '<div class="sechead" style="margin-top:22px"><h3 style="font-size:20px">In the most stores</h3></div><div class="allclear">' +
      common.map(function (k) { return '<span style="background:var(--paper);color:var(--navy);border:1px solid var(--rule)">' + esc(k) + ' ' + esc(bySku[k].d) + ': ' + bySku[k].st + ' stores, ' + bySku[k].q + ' units</span>'; }).join('') + '</div></section>';
  }
  /* Daily ops: one chip per report (count + state), then that report as a store-by-store board.
     Chips filter; "All reports" stacks every board. A store pill narrows every board to one store. */
  var IC = {
    ok: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#1E7A4C"/><path d="M5.8 10.3l2.7 2.7 5.7-6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bad: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#B3261E"/><path d="M6.6 6.6l6.8 6.8M13.4 6.6l-6.8 6.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
    warn: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M10 1.8l8.6 15.4H1.4z" fill="#F2B705" stroke="#8A6400" stroke-width="1.2" stroke-linejoin="round"/><path d="M10 7.4v4.6" stroke="#12284A" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="14.6" r="1.2" fill="#12284A"/></svg>',
    star: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#F2B705" stroke="#8A6400" stroke-width="1.2"/><path d="M10 4.6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L10 12.7l-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z" fill="#12284A"/></svg>',
    none: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="8.2" fill="none" stroke="#C7D0CB" stroke-width="1.6" stroke-dasharray="2.4 2.4"/></svg>'
  };
  function icon(k, label) { return '<span class="ic" role="img" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + IC[k] + '</span>'; }
  function opsStores() { return state.opsStore && state.opsStore !== 'all' ? [state.opsStore] : ORDER; }
  function inStore(x) { return opsStores().indexOf(x[0]) !== -1; }
  function stCell(s) { return '<span class="stc"><b>' + esc(SN(s)) + '</b><small>' + esc(STORES[s][1]) + '</small></span>'; }
  function board(cols, rows, cls) {
    if (!rows.length) return '<p class="oclear">' + IC.ok + '<span>Nothing open' + (state.opsStore !== 'all' ? ' for ' + esc(SN(state.opsStore)) : '') + '.</span></p>';
    return '<div class="scroll"><div class="obd ' + (cls || '') + '" role="table"><div class="r h" role="row">' + cols.map(function (c) { return '<span role="columnheader">' + c + '</span>'; }).join('') + '</div>' +
      rows.map(function (r) { return '<div class="r" role="row">' + r.map(function (c, i) { return '<span role="cell" data-l="' + esc(String(cols[i] || '').replace(/<[^>]+>/g, ' ').trim()) + '">' + (i ? '<span class="cv">' + c + '</span>' : c) + '</span>'; }).join('') + '</div>'; }).join('') + '</div></div>';
  }
  function sn(v) { return v ? '<span class="sn">' + esc(v) + '</span>' : '<span class="muted">Not listed</span>'; }
  function dayGrid(src, kind) {
    var cols = ['Store'].concat(OPS_DATES.map(function (d) { return '<span class="dh"><span class="dw">' + dow(d) + '</span><span class="dw1">' + dow(d).charAt(0) + '</span><b>' + md(d) + '</b></span>'; }));
    var rows = opsStores().map(function (s) {
      var v = src[s] || [];
      return [stCell(s)].concat(OPS_DATES.map(function (d, i) {
        if (kind === 'close') { var x = v[i]; return x == null ? icon('none', 'No report') : x ? icon('ok', dayLabel(d) + ': done') : icon('bad', dayLabel(d) + ': not done'); }
        var t = v[i]; if (!t) return icon('none', dayLabel(d) + ': no report'); var c = scanClass(t); return icon(c, dayLabel(d) + ': ' + t);
      }));
    });
    return '<div class="scroll"><div class="obd dg" role="table" style="--n:' + OPS_DATES.length + '"><div class="r h" role="row">' + cols.map(function (c) { return '<span role="columnheader">' + c + '</span>'; }).join('') + '</div>' +
      rows.map(function (r) { return '<div class="r" role="row">' + r.map(function (c) { return '<span role="cell">' + c + '</span>'; }).join('') + '</div>'; }).join('') + '</div></div>';
  }
  function daList(a) { return a.length ? a.map(function (x) { var p = String(x).split(', IMEI '); return '<span class="dai"><b>' + esc(p[0]) + '</b>' + (p[1] ? (p[1] === 'unknown' ? '<span class="muted">IMEI unknown</span>' : '<span class="sn">IMEI ' + esc(p[1]) + '</span>') : '') + '</span>'; }).join('') : '<span class="muted">None</span>'; }
  function opsCats() {
    var I = OPS_ITEMS, S = opsStores();
    var scanBad = 0, closeMiss = 0;
    S.forEach(function (s) { scanBad += (OPS_SCANS[s] || []).filter(function (v) { return v && scanClass(v) === 'bad'; }).length; closeMiss += (OPS_CLOSE[s] || []).filter(function (v) { return v === false; }).length; });
    var merchLow = S.filter(function (s) { return OPS_MERCH[s] && +OPS_MERCH[s][0] < 90; }).length;
    var daS = Object.keys(OPS_DA).filter(function (s) { return S.indexOf(s) !== -1; });
    var cntS = Object.keys(OPS_COUNT).filter(function (s) { return S.indexOf(s) !== -1; });
    var obs = S.reduce(function (t, s) { return t + (OPS_OBSOLETE[s] || 0); }, 0);
    var sum = function (a, i) { return a.reduce(function (t, x) { return t + x[i]; }, 0); };
    var ns = I.nonsell.filter(inStore), hy = I.hyla.filter(inStore), rs = I.restock.filter(inStore), cp = OPS_COMP.people.filter(function (p) { return S.indexOf(p[1]) !== -1; });
    return [
      { k: 'close', t: 'Closing checklist', n: closeMiss, sub: 'missed', body: function () { return dayGrid(OPS_CLOSE, 'close') + '<div class="legend"><span>' + IC.ok + 'Done</span><span>' + IC.bad + 'Not done</span><span>' + IC.none + 'No report</span></div>'; } },
      { k: 'scans', t: 'Daily device scans', n: scanBad, sub: 'problems', body: function () { return dayGrid(OPS_SCANS, 'scan') + '<div class="legend"><span>' + IC.ok + 'Counted</span><span>' + IC.warn + 'Counting or cancelled</span><span>' + IC.bad + 'No count or adjustment error</span><span>' + IC.none + 'No report</span></div>'; } },
      { k: 'count', t: 'Count completion', n: cntS.length, sub: cntS.length === 1 ? 'store' : 'stores', body: function () { return board(['Store', 'What didn’t finish'], cntS.map(function (s) { return [stCell(s), icon('bad', 'Not complete') + ' ' + esc(OPS_COUNT[s])]; }), 'c2'); } },
      { k: 'merch', t: 'Merch audit', n: merchLow, sub: 'under 90%', body: function () { return board(['Store', 'Result', 'Audited'], S.filter(function (s) { return OPS_MERCH[s]; }).map(function (s) { var m = OPS_MERCH[s], p = +m[0];
          return [stCell(s), (p >= 100 ? icon('star', '100%') : p >= 90 ? icon('ok', '90% or more') : icon('bad', 'Under 90%')) + ' <b class="num">' + esc(m[0]) + (isNaN(p) ? '' : '%') + '</b>', esc(m[1])]; }), 'c3') +
          '<div class="legend"><span>' + IC.star + '100%</span><span>' + IC.ok + '90% or more</span><span>' + IC.bad + 'Under 90%</span></div>'; } },
      { k: 'da', t: 'Device Alive', n: daS.length, sub: daS.length === 1 ? 'store' : 'stores', body: function () { return board(['Store', 'Loaded', 'Not running DA', 'Offline'], daS.map(function (s) { var d = OPS_DA[s];
          return [stCell(s), '<b class="num">' + d[0] + '%</b>', daList(d[1]), daList(d[2])]; }), 'c4'); } },
      { k: 'facilities', t: 'Facilities tickets', n: I.facilities.filter(inStore).length, sub: 'open', body: function () { return board(['Store', 'Ticket', 'Status', 'Requested'], I.facilities.filter(inStore).map(function (x) { return [stCell(x[0]), esc(x[1]), esc(x[2]), esc(x[3].replace('Requested ', ''))]; }), 'c4'); } },
      { k: 'shrink', t: 'Shrink research', n: I.shrink.filter(inStore).length, sub: 'open', body: function () { return board(['Store', 'Item', 'Serial number', 'Adjustment', 'Date'], I.shrink.filter(inStore).map(function (x) { return [stCell(x[0]), esc(x[1]), sn(x[4]), esc(x[2]), esc(x[3])]; }), 'c5s'); } },
      { k: 'nonsell', w: 'devices', t: 'Non-sellable', n: ns.length, sub: money(sum(ns, 4), 0), body: function () { return board(['Store', 'Device', 'Serial / IMEI', 'Days', 'Return', 'Price'], ns.map(function (x) { return [stCell(x[0]), esc(x[1]), sn(x[5]), '<b class="num' + (x[3] >= 5 ? ' badv' : '') + '">' + x[3] + '</b>', esc(x[2]), '<span class="num">' + money(x[4], 2) + '</span>']; }), 'c6'); } },
      { k: 'hyla', w: 'trade-ins', t: 'Pending Hyla', n: hy.length, sub: money(sum(hy, 4), 0), body: function () { return board(['Store', 'Trade-in', 'IMEI', 'Rep', 'Date', 'Value'], hy.map(function (x) { return [stCell(x[0]), esc(x[1]), sn(x[5]), esc(x[2]), esc(x[3]), '<span class="num">' + money(x[4], 2) + '</span>']; }), 'c6'); } },
      { k: 'eol', t: 'End-of-life devices', n: I.eol.filter(inStore).length, sub: 'to send', body: function () { return board(['Store', 'Device', 'IMEI'], I.eol.filter(inStore).map(function (x) { return [stCell(x[0]), esc(x[1]), sn(String(x[2]).replace(/^IMEI\s*/, ''))]; }), 'c3') + '<p class="note">Send with a Store to RL Warehouse transfer and write EOL on the label.</p>'; } },
      { k: 'restock', w: 'stores', t: 'Restocking fees', n: rs.length, sub: money(sum(rs, 1), 0), body: function () { return board(['Store', 'Dollars lost'], rs.map(function (x) { return [stCell(x[0]), '<b class="num badv">' + money(x[1], 2) + '</b>']; }), 'c2'); } },
      { k: 'comp', w: 'people', t: 'Comp offsets', n: cp.length, sub: money(sum(cp, 2), 0), body: function () { return board(['Employee', 'Store', 'Amount'], cp.map(function (p) { return ['<b>' + esc(p[0]) + '</b>', esc(SN(p[1])), '<span class="num">' + money(p[2], 2) + '</span>']; }), 'c3') + '<p class="note">' + esc(OPS_COMP.period) + '.</p>'; } },
      { k: 'obsolete', t: 'Obsolete accessories', n: obs, sub: 'units', body: function () { return obsoleteBoard(); } },
      { k: 'drawers', t: 'Open drawers', n: 0, sub: '', body: function () { return board([], []); } },
      { k: 's2s', t: 'Store-to-store transfers', n: 0, sub: '', body: function () { return board([], []); } },
      { k: 'notes', t: 'Product notes', n: 0, sub: '', body: function () { return board([], []); } }
    ];
  }
  function obsoleteBoard() {
    var S = opsStores(), max = Math.max.apply(null, ORDER.map(function (s) { return OPS_OBSOLETE[s] || 0; }).concat(1));
    var cat = function (d) { return /^SCP/.test(d) ? 'Screen protector' : /^CHR/.test(d) ? 'Charger' : /^CAB/.test(d) ? 'Cable' : 'Case'; };
    return '<div class="fleet">' + S.slice().sort(function (a, b) { return (OPS_OBSOLETE[b] || 0) - (OPS_OBSOLETE[a] || 0); }).map(function (s) {
      var it = (OPS_OBS_ITEMS[s] || []).slice().sort(function (a, b) { return b[2] - a[2] || a[1].localeCompare(b[1]); }), n = OPS_OBSOLETE[s] || 0;
      if (!n) return '<div class="obs none"><span><b>' + esc(SN(s)) + '</b><span class="small muted"> ' + esc(STORES[s][1]) + '</span></span><span class="okv">None on hand</span></div>';
      return '<details class="obs"><summary><span><b>' + esc(SN(s)) + '</b><span class="small muted"> ' + esc(STORES[s][1]) + '</span></span>' +
        '<span class="obar"><span style="width:' + (n / max * 100).toFixed(1) + '%"></span></span><span class="num">' + n + '</span><span class="small muted">' + it.length + ' SKUs</span></summary>' +
        '<div class="tbl"><div class="ogrid" role="table" aria-label="' + esc(SN(s)) + ' obsolete accessories"><div class="r h" role="row"><span>SKU</span><span>Item</span><span>Type</span><span>On hand</span></div>' +
        it.map(function (x) { return '<div class="r" role="row"><span class="sku">' + esc(x[0]) + '</span><span>' + esc(x[1]) + '</span><span class="muted">' + cat(x[1]) + '</span><span><b>' + x[2] + '</b></span></div>'; }).join('') + '</div></div></details>';
    }).join('') + '</div><p class="note"><b>To send them back:</b> OPUS transfer out, Store to RL Warehouse Transfer, reason NSR, “Obsolete” in the comment, then each SKU and quantity.</p>';
  }
  // The report comes out each morning with the previous day's results.
  function opsReportLabel() {
    var last = OPS_DATES[OPS_DATES.length - 1];
    if (!last) return 'Report through ' + OPS_UPDATED;
    var p = last.split('-'), f = function (n) { return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n, 12)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }); };
    return f(1) + ' report, results through ' + dow(last) + ', ' + f(0);
  }
  function viewOps() {
    if (!state.opsCat) state.opsCat = 'all';
    if (!state.opsStore) state.opsStore = 'all';
    var cats = opsCats(), sel = state.opsCat, open = cats.filter(function (c) { return c.n > 0; }).length;
    var chips = '<div class="opchips" role="group" aria-label="Reports">' +
      '<button type="button" class="opchip all" data-opcat="all" aria-pressed="' + (sel === 'all') + '"><span class="t">All reports</span><b class="num">' + open + '</b><span class="s">need attention</span></button>' +
      cats.map(function (c) { var st = c.n > 0 ? (c.k === 'obsolete' || c.k === 'comp' ? 'warn' : 'bad') : 'ok';
        return '<button type="button" class="opchip ' + st + '" data-opcat="' + c.k + '" aria-pressed="' + (sel === c.k) + '"><span class="t">' + esc(c.t) + '</span>' +
          (c.n > 0 ? '<b class="num">' + c.n + '</b><span class="s">' + esc(c.sub) + '</span>' : '<span class="clr">' + IC.ok + 'Clear</span>') + '</button>'; }).join('') + '</div>';
    var pills = '<div class="seg opstores" role="group" aria-label="Store"><button type="button" data-opstore="all" aria-pressed="' + (state.opsStore === 'all') + '">All stores</button>' +
      ORDER.map(function (s) { return '<button type="button" data-opstore="' + s + '" aria-pressed="' + (state.opsStore === s) + '">' + esc(SN(s)) + '</button>'; }).join('') + '</div>';
    var show = sel === 'all' ? cats.filter(function (c) { return c.n > 0 || ['close', 'scans', 'merch'].indexOf(c.k) !== -1; }) : cats.filter(function (c) { return c.k === sel; });
    var boards = show.map(function (c) {
      return '<section class="opsec" id="ops-' + c.k + '"><header><h2>' + esc(c.t) + '</h2>' + (c.n > 0 ? '<span class="pill ' + (c.k === 'obsolete' || c.k === 'comp' ? 'warn' : 'bad') + '">' + c.n + ' ' + esc(c.w ? c.w + ', ' + c.sub : c.sub) + '</span>' : '<span class="pill ok">Clear</span>') + '</header>' + c.body() + '</section>';
    }).join('');
    var quiet = sel === 'all' ? cats.filter(function (c) { return !c.n && ['close', 'scans', 'merch'].indexOf(c.k) === -1; }) : [];
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">Daily ops review</h1><p>' + esc(opsReportLabel()) + '</p></div>' + chips + pills + '</section>' +
      boards + (quiet.length ? '<p class="oclear quiet">' + IC.ok + '<span>Also clear: ' + quiet.map(function (c) { return esc(c.t); }).join(', ') + '.</span></p>' : '');
  }

  /* ---------- coachings ---------- */
  // Coached people show by name in green. The report lists only who still needs a coaching, so the store's
  // roster is everyone named in either half's list; anyone coached who isn't named there shows as "Coached".
  function seats(done, still, s) {
    var c = s ? COACH[s] : null, roster = [];
    if (c) [c[2], c[5]].forEach(function (l) { (l || []).forEach(function (n) { if (roster.indexOf(n) === -1) roster.push(n); }); });
    var coached = roster.filter(function (n) { return still.indexOf(n) === -1; }).slice(0, done);
    var out = coached.map(function (n) { return '<span class="seat done">' + esc(n) + '</span>'; });
    for (var i = coached.length; i < done; i++) out.push('<span class="seat done">Coached</span>');
    return out.concat(still.map(function (n) { return '<span class="seat need">' + esc(n) + '</span>'; })).join('');
  }
  function viewCoaching() {
    var o = H2 ? 3 : 0, due = H2 ? DAYS_IN_MONTH : 15, left = due - DAY_OF_MONTH + 1;
    var D = 0, N = 0; ORDER.forEach(function (s) { D += COACH[s][o]; N += COACH[s][o + 1]; });
    var complete = ORDER.filter(function (s) { return COACH[s][o] >= COACH[s][o + 1]; }).length;
    var list = ORDER.slice().sort(function (a, b) { var x = COACH[a], y = COACH[b]; return (x[o] >= x[o + 1]) - (y[o] >= y[o + 1]) || (y[o + 1] - y[o]) - (x[o + 1] - x[o]) || SN(a).localeCompare(SN(b)); });
    var rows = list.map(function (s) {
      var c = COACH[s], ok = c[o] >= c[o + 1];
      return '<div class="crow"><span><b>' + esc(SN(s)) + '</b><span class="small muted" style="display:block">' + esc(STORES[s][1]) + '</span></span>' +
        '<span class="seats">' + seats(c[o], c[o + 2], s) + '</span><span class="ct ' + (ok ? 'okv' : 'badv') + '">' + c[o] + '/' + c[o + 1] + '</span></div>';
    }).join('');
    var w = N ? D / N * 100 : 0;
    var other = H2
      ? (function () { var d1 = 0, n1 = 0; ORDER.forEach(function (s) { d1 += COACH[s][0]; n1 += COACH[s][1]; }); return '<section class="sec"><div class="sechead"><h2>First half, ' + MON3 + ' 1 to 15</h2><p>Closed</p></div><p class="muted" style="margin:0">' + d1 + ' of ' + n1 + ' employees were coached in the first half.</p></section>'; })()
      : (function () { var n2 = 0; ORDER.forEach(function (s) { n2 += COACH[s][4]; }); return '<section class="sec"><div class="sechead"><h2>Second half, ' + MON3 + ' 16 to ' + DAYS_IN_MONTH + '</h2><p>Opens ' + wdName(16) + ', ' + MON3 + ' 16</p></div><p class="muted" style="margin:0">' + n2 + ' employees across 8 stores will need a second coaching.</p></section>'; })();
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">Coachings</h1><p>' + (H2 ? 'Second' : 'First') + ' half is due ' + wdName(due) + ', ' + MON3 + ' ' + due + '. ' + left + (left === 1 ? ' day' : ' days') + ' left, counting today.</p></div>' +
      '<div class="tally"><div><div class="num">' + D + ' of ' + N + '</div><span class="l">employees coached this half</span></div><div><div class="num">' + complete + ' of 8</div><span class="l">stores complete</span></div>' +
      '<div class="grow"><div class="btrack"><span class="fill" style="display:block;width:' + w.toFixed(1) + '%;background:' + (w >= 100 ? '#7FD3A2' : '#FF9A90') + '"></span></div><span class="l">Updated ' + esc(COACH_UPDATED) + '</span></div></div></section>' +
      '<section class="sec"><div class="sechead"><h2>' + (H2 ? 'Second half, by the ' + (DAYS_IN_MONTH === 31 ? '31st' : DAYS_IN_MONTH + 'th') : 'First half, by the 15th') + '</h2><p>Red names still need a coaching</p></div><div class="fleet">' + rows + '</div>' +
      '<p class="note">Every employee except the SM, once by the 15th and again from the 16th to month end. Coachings by an ASM and follow-ups count. A coaching counts toward the half its confirmation email lands in.</p></section>' + other;
  }

  /* ---------- bounty hunter ---------- */
  var COURSE = { CE: 'Connectivity Expert course', SM: 'Store Manager course', DM: 'District Manager course' };
  function viewBounty() {
    var ppl = BOUNTY.filter(function (p) { return p[1]; }), all = BOUNTY, done = all.filter(function (p) { return p[3] >= 100; }), wanted = all.filter(function (p) { return p[3] < 100; });
    var posters = wanted.length ? '<div class="posters">' + wanted.map(function (p) {
      return '<div class="poster"><div class="w">Wanted</div><div class="who">' + esc(p[0]) + '</div><div class="small muted">' + esc(SN(p[1])) + (p[1] && STORES[p[1]][1] !== p[0] ? ', SM ' + esc(STORES[p[1]][1]) : '') + '</div>' +
        '<div class="p0">' + p[3] + '%</div><div class="small">' + esc(COURSE[p[2]]) + '</div></div>';
    }).join('') + '</div>' : '<div class="allclear"><span>Every bounty collected</span></div>';
    var courses = ['CE', 'SM', 'DM'].map(function (c) {
      var g = all.filter(function (p) { return p[2] === c; }), d = g.filter(function (p) { return p[3] >= 100; }).length, t = d / g.length;
      return '<div class="mrow"><div class="top"><b>' + esc(COURSE[c]) + '</b><span class="num" style="font-size:22px;color:' + (t >= 1 ? 'var(--hit)' : 'var(--miss)') + '">' + d + '/' + g.length + '</span></div><div class="track"><div class="fill" style="width:' + (t * 100).toFixed(1) + '%;background:' + (t >= 1 ? 'var(--hit)' : 'var(--miss)') + '"></div></div></div>';
    }).join('');
    var stores = ORDER.map(function (s) { var g = ppl.filter(function (p) { return p[1] === s; }); return { s: s, g: g, d: g.filter(function (p) { return p[3] >= 100; }).length }; })
      .sort(function (a, b) { return a.d / a.g.length - b.d / b.g.length || SN(a.s).localeCompare(SN(b.s)); });
    var srows = stores.map(function (x) {
      var ok = x.d === x.g.length;
      return '<div class="crow"><span><b>' + esc(SN(x.s)) + '</b><span class="small muted" style="display:block">' + esc(STORES[x.s][1]) + '</span></span><span class="seats">' +
        x.g.map(function (p) { return '<span class="seat ' + (p[3] >= 100 ? 'done' : 'need') + '" title="' + esc(p[3] >= 100 ? 'Finished ' + p[4] : 'Not started') + '">' + esc(p[0]) + '</span>'; }).join('') +
        '</span><span class="ct ' + (ok ? 'okv' : 'badv') + '">' + x.d + '/' + x.g.length + '</span></div>';
    }).join('');
    var w = done.length / all.length * 100;
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">UKG</h1><p>Weekly courses ' + esc(BOUNTY_WEEK) + '. Closes ' + bountyDue(true) + ' at 8 PM.</p></div>' +
      '<div class="tally"><div><div class="num">' + done.length + ' of ' + all.length + '</div><span class="l">courses complete</span></div><div><div class="num">' + wanted.length + '</div><span class="l">still wanted</span></div>' +
      '<div class="grow"><div class="btrack"><span class="fill" style="display:block;width:' + w.toFixed(1) + '%;background:' + (w >= 100 ? '#7FD3A2' : '#F2B705') + '"></span></div><span class="l">From the training report exported ' + esc(BOUNTY_EXPORTED) + '</span></div></div></section>' +
      '<section class="sec"><div class="sechead"><h2>Most wanted</h2><p>Not finished yet</p></div>' + posters + '</section>' +
      '<section class="sec"><div class="sechead"><h2>By course</h2></div><div class="cg">' + courses + '</div></section>' +
      '<section class="sec"><div class="sechead"><h2>By store</h2><p>Green finished, red still wanted</p></div><div class="fleet">' + srows + '</div></section>';
  }

  function viewMore() {
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">More</h1></div><div class="more">' +
      [['rankings', 'Rankings', 'Top store belt and today’s top 3'], ['needs', 'Needs', 'What each store needs tomorrow'], ['streaks', 'Streaks', 'Days since sold, streaks and best days'], ['bounty', 'UKG', 'This week’s training courses'], ['live', 'Live Scores', 'Face-Off scoreboard: today’s duel, 1-Shot, Armada Cup and records'], ['reps', 'CE Results', 'Every rep: Summit, goals, quality and bonus status'], ['gmobile', 'G-Mobile', 'The Grand Line SharePoint (password)']]
        .map(function (m) { return '<a href="' + navHref(m[0]) + '"><b>' + m[1] + '</b><span class="small muted">' + m[2] + '</span></a>'; }).join('') + '</div></section>';
  }

  /* store page: ops and people for one store */
  function storeOpsPeople(s) {
    var c = COACH[s], b = BOUNTY.filter(function (p) { return p[1] === s; }), bw = b.filter(function (p) { return p[3] < 100; }), oi = openItems(s);
    var items = []; ['nonsell', 'hyla', 'eol', 'shrink', 'facilities'].forEach(function (k) { OPS_ITEMS[k].forEach(function (x) { if (x[0] === s) items.push(x[1]); }); });
    if (OPS_COUNT[s]) items.push(OPS_COUNT[s]);
    if (OPS_OBSOLETE[s]) items.push(OPS_OBSOLETE[s] + ' obsolete accessories to send back');
    return '<section class="sec"><div class="sechead"><h2>Ops and people</h2><p>Daily ops through ' + esc(OPS_UPDATED) + '</p></div><div class="mini">' +
      '<a class="box" href="#ops-' + s + '" style="text-decoration:none"><h3><span>Daily ops</span><span class="num ' + (oi ? 'badv' : 'okv') + '">' + (oi ? oi + ' open' : 'Clear') + '</span></h3>' +
        '<div class="item"><span>Closing checklist</span>' + closeStrip(s) + '</div><div class="item"><span>Device scans</span>' + scanStrip(s) + '</div>' +
        (items.length ? '<p class="lead" style="margin:8px 0 0">' + esc(items.join(', ')) + '</p>' : '') + '</a>' +
      '<a class="box" href="#coaching" style="text-decoration:none"><h3><span>Coachings</span><span class="num ' + (c[H2 ? 3 : 0] >= c[H2 ? 4 : 1] ? 'okv' : 'badv') + '">' + c[H2 ? 3 : 0] + '/' + c[H2 ? 4 : 1] + '</span></h3><p class="lead">' + (H2 ? 'Second half, due ' + MON3 + ' ' + DAYS_IN_MONTH : 'First half, due ' + MON3 + ' 15') + '</p><div class="seats">' + (H2 ? seats(c[3], c[5], s) : seats(c[0], c[2], s)) + '</div></a>' +
      '<a class="box" href="#bounty" style="text-decoration:none"><h3><span>UKG</span><span class="num ' + (bw.length ? 'badv' : 'okv') + '">' + (b.length - bw.length) + '/' + b.length + '</span></h3><p class="lead">Weekly courses, close Wed 8 PM</p><div class="seats">' +
        b.map(function (p) { return '<span class="seat ' + (p[3] >= 100 ? 'done' : 'need') + '">' + esc(p[0]) + '</span>'; }).join('') + '</div></a>' +
      '</div></section>';
  }


  /* ---------- At Risk (who's short of a bonus qualifier; data and rules shared from index.html via window.KP_ATR) ---------- */
  function atrGrid(people, showStore) {
    var head = '<div class="r h" role="row"><span>Seller</span>' + (showStore ? '<span>Store</span>' : '') + '<span>New voice</span><span>Internet</span><span>Status</span></div>';
    return '<div class="tbl"><div class="grid atr ' + (showStore ? 'atr5' : 'atr4') + '" role="table" aria-label="Bonus qualifier status">' + head + people.map(function (p) {
      var m = /#(\d+)$/.exec(p.store);
      return '<div class="r" role="row"><span>' + esc(p.name) + '</span>' + (showStore ? '<span>' + esc(m ? SN(m[1]) : p.store) + '</span>' : '') + '<span>' + p.nv + ' / ' + p.vmin + '</span><span>' + p.intv + '</span>' +
        (p.risk ? '<span class="rd">Needs ' + esc(p.need) + '</span>' : '<span class="g">On track</span>') + '</div>';
    }).join('') + '</div></div>';
  }
  function viewAtRisk() {
    var A = window.KP_ATR;
    if (!A) return '<section class="sec"><p class="muted">At Risk isn\'t available right now.</p></section>';
    var people = A.people(A.district('cincinnati')), risk = people.filter(function (p) { return p.risk; }), ok = people.filter(function (p) { return !p.risk; });
    var oneNet = risk.filter(function (p) { return p.need === '1 internet (AIA)'; });
    return '<section class="sec"><div class="sechead"><h1 style="font-size:34px">At Risk</h1><p>' + risk.length + ' of ' + people.length + ' sellers are short of a bonus qualifier. Snapshot ' + esc(A.snap) + '.</p></div>' +
      (oneNet.length ? '<p class="atrhot"><b>' + oneNet.length + (oneNet.length === 1 ? ' seller is' : ' sellers are') + ' one internet away:</b> ' + oneNet.map(function (p) { return esc(p.name); }).join(', ') + '. A home internet check on every guest clears them.</p>' : '') +
      (risk.length ? atrGrid(risk, true) : '<p class="muted">Everyone meets the minimums.</p>') + '</section>' +
      (ok.length ? '<section class="sec"><div class="sechead"><h2>On track</h2><p>' + ok.length + ' sellers meet the minimums</p></div>' + atrGrid(ok, true) + '</section>' : '') +
      '<p class="muted small" style="margin-top:18px">Based on posted new voice and internet in the Actuals report, against each seller\'s voice minimum and 1 internet. A seller who is short of the new voice or internet minimum is not paid bonus for the month until they clear it.</p>';
  }
  function atRiskStore(s) {
    var A = window.KP_ATR; if (!A) return '';
    var st = A.store(s); if (!st) return '';
    var people = A.people([st]); if (!people.length) return '';
    var risk = people.filter(function (p) { return p.risk; }).length;
    return '<section class="sec"><div class="sechead"><h2>At Risk</h2><p>' + risk + ' of ' + people.length + ' sellers short of a bonus qualifier. Snapshot ' + esc(A.snap) + '.</p></div>' + atrGrid(people, false) + '</section>';
  }
  /* ---------- router ---------- */
  function route() { var h = (location.hash || '#today').slice(1); return h; }
  function render() {
    var h = route();
    // #ops-401 is Daily ops filtered to one store (from a store page); plain #ops shows all stores.
    var opsStore = /^ops-/.test(h) && STORES[h.slice(4)] ? h.slice(4) : null;
    if (opsStore || h === 'ops') state.opsStore = opsStore || 'all';
    if (opsStore) h = 'ops';
    var known = NAV.some(function (n) { return n[0] === h; }) || h === 'more';
    var tab = /^store-/.test(h) ? 'stores' : (known ? h : 'today');
    var body = /^store-/.test(h) ? viewStore(h.slice(6)) + (STORES[h.slice(6)] ? atRiskStore(h.slice(6)) : '') : h === 'atrisk' ? viewAtRisk() : h === 'stores' ? viewStores() : h === 'rankings' ? viewRankings() : h === 'needs' ? viewNeeds() : h === 'streaks' ? viewStreaks() :
      h === 'ops' ? viewOps() : h === 'coaching' ? viewCoaching() : h === 'bounty' ? viewBounty() : h === 'gmobile' ? (GM.lastH !== 'gmobile' && GM.token && !GM.busy ? (GM.links = null, viewGMobile()) : viewGMobile()) : h === 'more' ? viewMore() : viewToday();
    document.getElementById('v2app').innerHTML = body;
    var link = function (n, cur) { return '<a href="' + navHref(n[0]) + '"' + (cur ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; };
    document.getElementById('v2tabs').innerHTML = NAV.map(function (n) { return link(n, n[0] === tab); }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('#app [role="table"]'), function (t) {
      var h = t.querySelector('.r.h, .h[role="row"]'); if (!h) return;
      var names = Array.prototype.map.call(h.children, function (c) { return c.textContent.trim(); });
      Array.prototype.forEach.call(t.querySelectorAll('[role="row"]'), function (r) { if (r === h) return; Array.prototype.forEach.call(r.children, function (c, i) { if (!c.hasAttribute('data-l')) c.setAttribute('data-l', names[i] || ''); }); });
    });
    var btab = MORE.indexOf(tab) !== -1 ? 'more' : tab;
    document.getElementById('v2bnav').innerHTML = BNAV.map(function (n) { return '<a href="' + navHref(n[0]) + '"' + (n[0] === tab ? ' aria-current="page"' : '') + '>' + BICON[n[0]] + '<span>' + n[1] + '</span></a>'; }).join('');
    var sel = document.getElementById('range');
    if (sel) sel.addEventListener('change', function () { state.range = +sel.value; render(); });
    var fb = document.getElementById('fleetbtn');
    if (fb) fb.addEventListener('click', function () { state.fleetOpen = !state.fleetOpen; var w = fb.closest('.fleetwrap'); w.classList.toggle('open', state.fleetOpen); fb.setAttribute('aria-expanded', String(state.fleetOpen)); fb.textContent = state.fleetOpen ? 'Hide stores' : 'Show all stores'; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-opcat]'), function (b) { b.addEventListener('click', function () { state.opsCat = b.getAttribute('data-opcat'); render(); }); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-opstore]'), function (b) { b.addEventListener('click', function () { var v = b.getAttribute('data-opstore'); state.opsStore = v; var want = v === 'all' ? '#ops' : '#ops-' + v; if (location.hash !== want) location.hash = want; else render(); }); });
    gmWire(); GM.lastH = h;
    Array.prototype.forEach.call(document.querySelectorAll('[data-tier]'), function (b) { b.addEventListener('click', function () { state.tier = +b.getAttribute('data-tier'); render(); }); });
  }
  V2R = render;
  V2EXTRA_INIT();
}
var BOUNTY_WEEK = '1226', BOUNTY_DUE = '2026-12-09';
function bountyDue(long) { var p = BOUNTY_DUE.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12));
  return long ? d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' }) : 'Wed ' + (+p[1]) + '/' + (+p[2]); }
/* Daily ops, Coachings and Bounty Hunter from netlify/functions/v2ops.js; any part missing keeps the shipped copy. */
function applyOps(o) {
  if (o.dates && o.dates.length && o.scans) { OPS_DATES = o.dates; OPS_SCANS = o.scans; if (o.close) OPS_CLOSE = o.close; if (o.updated) OPS_UPDATED = o.updated; }
  if (o.merch) OPS_MERCH = o.merch;
  if (o.da) OPS_DA = o.da;
  if (o.count) OPS_COUNT = o.count;
  if (o.items) Object.keys(o.items).forEach(function (k) { OPS_ITEMS[k] = o.items[k]; });
  if (o.comp && o.comp.people) OPS_COMP = o.comp;
  if (o.obsolete) { OPS_OBSOLETE = o.obsolete; OPS_OBS_ITEMS = o.obsItems || {}; }
  if (o.coach) { Object.keys(o.coach).forEach(function (s) { COACH[s] = o.coach[s]; }); if (o.coachUpdated) COACH_UPDATED = o.coachUpdated; }
  if (o.bounty && o.bounty.length) {
    // Who's who comes from the app's roster (store, role); the report only has names.
    var key = function (n) { return String(n).toLowerCase().replace(/\s+/g, ' ').trim(); };
    var latest = o.bounty.reduce(function (m, r) { return r[3] > m ? r[3] : m; }, '');
    var week = o.bounty.filter(function (r) { return r[3] === latest; }), byName = {};
    week.forEach(function (r) { byName[key(r[0])] = r; });
    BOUNTY = BOUNTY.map(function (p) { var r = byName[key(p[0])]; return r ? [p[0], p[1], p[2], r[2], r[2] >= 100 ? r[4] : ''] : null; }).filter(Boolean);
    if (o.bountyExported) BOUNTY_EXPORTED = o.bountyExported;
    var wk = /(\d{3,4})\s*$/.exec(week[0][1] || ''); if (wk) BOUNTY_WEEK = wk[1];
    // Courses open Thursday and close the next Wednesday at 8 PM.
    var e = latest.split('-'), due = new Date(Date.UTC(+e[0], +e[1] - 1, +e[2], 12)); do { due.setUTCDate(due.getUTCDate() + 1); } while (due.getUTCDay() !== 3);
    BOUNTY_DUE = due.toISOString().slice(0, 10);
  }
}
/* Live numbers from netlify/functions/v2data.js and v2ops.js, loaded the first time Cincinnati opens. */
var V2R = null, V2WHEN = '', V2STATE = 'idle', V2OPTS = {};
function v2load() {
  V2STATE = 'loading';
  var finish = function () { V2STATE = 'ready'; KP_START(); if (V2OPTS.onReady) V2OPTS.onReady(); };
  var t = setTimeout(finish, 8000);
  var get = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  Promise.all([get('/.netlify/functions/v2data'), get('/.netlify/functions/v2ops')]).then(function (res) {
    if (V2STATE !== 'loading') return;
    clearTimeout(t);
    var d = res[0], o = res[1];
    if (o) { try { applyOps(o); } catch (e) {} }
    if (d && d.today && d.rows && d.rows.length) {
      ROWS = d.rows; TODAY = d.today; DAYS_LEFT_TODAY = d.daysLeft;
      Object.keys(STORES).forEach(function (s) { var x = d.stores && d.stores[s]; if (!x) return; if (x.goals) { if (x.goals[5] == null) x.goals[5] = STORES[s][3][5]; STORES[s][3] = x.goals; } STORES[s][4] = x.mtd; STORES[s][5] = x.last; });
      var et = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
      if (et.getHours() < 9) et.setDate(et.getDate() - 1);
      var bd = et.getFullYear() + '-' + String(et.getMonth() + 1).padStart(2, '0') + '-' + String(et.getDate()).padStart(2, '0');
      KP_LIVE = { final: d.today < bd, pulled: d.pulledAt };
      var p = d.today.split('-'), day = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12));
      var lbl = day.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' });
      var at = d.pulledAt ? new Date(d.pulledAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) : '';
      V2WHEN = 'Cincinnati district. ' + lbl + (KP_LIVE.final ? ', final numbers.' : ', updated ' + at + '.');
    }
    finish();
  });
}
var V2EXTRA_INIT = function () {};
function v2esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
window.KPV2 = {
  // mount: the app's container. opts.back = [data-act, label] for the district button; opts.links = [[label, url, target]].
  render: function (mount, opts) {
    V2OPTS = opts || {};
    // The main app re-renders whenever any district's data arrives; only redraw Cincinnati when its page changed.
    var key = location.hash + '|' + V2STATE;
    if (!V2OPTS.force && mount.firstChild && mount.firstChild.className === 'v2root' && mount.getAttribute('data-v2key') === key) return;
    mount.setAttribute('data-v2key', key);
    var back = V2OPTS.back || ['switch-district', 'Districts'];
    var links = (V2OPTS.links || []).map(function (l) { return '<a class="xlink" href="' + v2esc(l[1]) + '" target="' + v2esc(l[2] || '_blank') + '" rel="noopener noreferrer">' + v2esc(l[0]) + '</a>'; }).join('');
    mount.innerHTML = '<div class="v2root"><header class="mast"><div class="wrap"><a class="brand" href="#today">KPIrates</a>' +
      '<span class="when" id="kpwhen">' + v2esc(V2WHEN || (V2STATE === 'ready' ? 'Cincinnati district.' : 'Cincinnati district. Loading today’s numbers…')) + '</span>' +
      '<button class="district" type="button" data-act="' + v2esc(back[0]) + '">' + v2esc(back[1]) + '</button>' +
      '<nav class="tabs" aria-label="Sections" id="v2tabs"></nav></div></header>' +
      '<main class="wrap" id="v2app">' + (V2STATE === 'ready' ? '' : '<p class="v2wait">Loading today’s numbers…</p>') + '</main>' +
      (links ? '<div class="wrap xlinks">' + links + '</div>' : '') +
      '<nav class="bottomnav" aria-label="Sections" id="v2bnav"></nav></div>';
    if (V2STATE === 'idle') v2load();
    else if (V2STATE === 'ready' && V2R) V2R();
  }
};

})();
