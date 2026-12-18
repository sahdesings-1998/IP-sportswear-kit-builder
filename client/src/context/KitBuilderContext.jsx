import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchDesignsBySport,
  fetchSports,
  uploadBadgeFile,
  uploadSponsorFile
} from '../services/api';
import { MAX_SPONSORS, SPONSOR_SPOTS } from '../constants/kitConstants';
import { cleanUploadedImage, isPaleHex } from '../utils/kitEngine';

const KitBuilderContext = createContext(null);

const SPORTS_SLUGS = ['football', 'rugby', 'cricket', 'hockey'];

function createBlankSportState() {
  return {
    designId: null,
    designIdentifier: null,
    kitType: 'outfield',
    colourwayId: null,
    colourwayName: 'Brochure default',
    colours: {
      main: '#c8102e',
      contrast: '#f7f7f5',
      trim: '#c8102e',
      shorts: '#17181a',
      socks: '#c8102e',
      numberColour: '#ffffff'
    },
    goalkeeperColours: {
      main: '#ffd400',
      contrast: '#17181a',
      trim: '#17181a',
      shorts: '#17181a',
      socks: '#17181a',
      numberColour: '#17181a'
    },
    numberColourChosen: false,
    badge: null, // { assetId, url, originalFilename, objectUrl, cleanedImg, placement, positionX, positionY, scale, removedBackground }
    badgeName: '',
    shortsBadge: false,
    sponsors: {}, // spot -> { assetId, url, originalFilename, objectUrl, cleanedImg, colourMode, positionX, positionY, scale, removedBackground }
    backNumber: '10',
    backName: ''
  };
}

function createInitialAllSportsState() {
  return Object.fromEntries(SPORTS_SLUGS.map((slug) => [slug, createBlankSportState()]));
}

export function KitBuilderProvider({ children, initialSport = 'football' }) {
  const [sports, setSports] = useState([]);
  const [activeSportSlug, setActiveSportSlug] = useState(
    SPORTS_SLUGS.includes(initialSport) ? initialSport : 'football'
  );
  const [designsBySport, setDesignsBySport] = useState({});
  const [sportStates, setSportStates] = useState(createInitialAllSportsState);
  const [previewView, setPreviewView] = useState('front');
  const [previewZoom, setPreviewZoom] = useState(1);
  const [loadingSports, setLoadingSports] = useState(true);
  const [loadingDesigns, setLoadingDesigns] = useState(true);
  const [apiError, setApiError] = useState('');
  const [activeStep, setActiveStep] = useState(1);

  const objectUrlsRef = useRef(new Set());

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const registerObjectUrl = (url) => {
    if (url) objectUrlsRef.current.add(url);
  };

  const revokeObjectUrl = (url) => {
    if (url && objectUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  };

  // Load sports catalog from backend
  useEffect(() => {
    let mounted = true;
    setLoadingSports(true);
    fetchSports()
      .then((list) => {
        if (!mounted) return;
        setSports(list);
        setApiError('');
      })
      .catch((err) => {
        if (!mounted) return;
        setApiError(err.response?.data?.message || 'Unable to load sports catalog. Please try again.');
      })
      .finally(() => {
        if (mounted) setLoadingSports(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Load designs when active sport changes (if not yet cached)
  useEffect(() => {
    let mounted = true;
    if (designsBySport[activeSportSlug]) {
      setLoadingDesigns(false);
      return;
    }

    setLoadingDesigns(true);
    fetchDesignsBySport(activeSportSlug)
      .then(({ data }) => {
        if (!mounted) return;
        setDesignsBySport((prev) => ({ ...prev, [activeSportSlug]: data }));
        setApiError('');

        // Auto-select first design if none selected for this sport
        if (data.length > 0) {
          setSportStates((prev) => {
            const cur = prev[activeSportSlug];
            if (cur.designIdentifier && data.some((d) => d.designIdentifier === cur.designIdentifier)) {
              return prev;
            }
            const first = data[0];
            const cw = first.colourways?.[0];
            const gkCw = first.goalkeeperColourways?.[0];
            const nextColours = cw
              ? {
                  main: cw.main,
                  contrast: cw.contrast,
                  trim: cw.trim,
                  shorts: cw.shorts,
                  socks: cw.socks || '',
                  numberColour: cw.numberColour || (isPaleHex(cw.main) ? '#17181a' : '#ffffff')
                }
              : cur.colours;

            const nextGk = gkCw
              ? {
                  main: gkCw.main,
                  contrast: gkCw.contrast,
                  trim: gkCw.trim,
                  shorts: gkCw.shorts,
                  socks: gkCw.socks || '',
                  numberColour: gkCw.numberColour || (isPaleHex(gkCw.main) ? '#17181a' : '#ffffff')
                }
              : cur.goalkeeperColours;

            return {
              ...prev,
              [activeSportSlug]: {
                ...cur,
                designId: first._id,
                designIdentifier: first.designIdentifier,
                colourwayId: cw?.id || null,
                colourwayName: cw?.name || 'Brochure default',
                colours: nextColours,
                goalkeeperColours: nextGk
              }
            };
          });
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setApiError(err.response?.data?.message || 'Unable to load kit designs.');
      })
      .finally(() => {
        if (mounted) setLoadingDesigns(false);
      });

    return () => {
      mounted = false;
    };
  }, [activeSportSlug, designsBySport]);

  const activeSport = useMemo(
    () => sports.find((s) => s.slug === activeSportSlug) || null,
    [sports, activeSportSlug]
  );

  const currentKitState = sportStates[activeSportSlug];

  const allSportDesigns = useMemo(
    () => designsBySport[activeSportSlug] || [],
    [designsBySport, activeSportSlug]
  );

  const visibleDesigns = useMemo(() => {
    if (activeSportSlug === 'football' && currentKitState.kitType === 'goalkeeper') {
      return allSportDesigns.filter((d) => d.goalkeeperAllowed);
    }
    return allSportDesigns;
  }, [allSportDesigns, activeSportSlug, currentKitState.kitType]);

  const selectedDesign = useMemo(() => {
    return (
      visibleDesigns.find((d) => d.designIdentifier === currentKitState.designIdentifier) ||
      visibleDesigns[0] ||
      null
    );
  }, [visibleDesigns, currentKitState.designIdentifier]);

  const selectSport = useCallback((slug) => {
    if (!SPORTS_SLUGS.includes(slug)) return;
    setActiveSportSlug(slug);
    setActiveStep(1);
  }, []);

  const selectKitType = useCallback(
    (kitType) => {
      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        const list =
          activeSportSlug === 'football' && kitType === 'goalkeeper'
            ? allSportDesigns.filter((d) => d.goalkeeperAllowed)
            : allSportDesigns;

        let nextDesign = list.find((d) => d.designIdentifier === cur.designIdentifier);
        if (!nextDesign && list.length > 0) {
          nextDesign = list[0];
        }

        const nextGk = { ...cur.goalkeeperColours };
        if (kitType === 'goalkeeper' && nextDesign?.goalkeeperColourways?.[0]) {
          const gk = nextDesign.goalkeeperColourways[0];
          nextGk.main = gk.main;
          nextGk.contrast = gk.contrast;
          nextGk.trim = gk.trim;
          nextGk.shorts = gk.shorts;
          nextGk.socks = gk.socks || nextGk.socks;
          if (!cur.numberColourChosen) {
            nextGk.numberColour = isPaleHex(gk.main) ? '#17181a' : '#ffffff';
          }
        }

        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            kitType,
            designId: nextDesign?._id || cur.designId,
            designIdentifier: nextDesign?.designIdentifier || cur.designIdentifier,
            goalkeeperColours: nextGk
          }
        };
      });
    },
    [activeSportSlug, allSportDesigns]
  );

  const selectDesign = useCallback(
    (designDoc) => {
      if (!designDoc) return;
      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        const isKeeper = activeSportSlug === 'football' && cur.kitType === 'goalkeeper';
        const cw = designDoc.colourways?.[0];
        const gkCw = designDoc.goalkeeperColourways?.[0];

        const nextColours = cw
          ? {
              main: designDoc.whites ? '#f7f7f5' : cw.main,
              contrast: cw.contrast,
              trim: cw.trim,
              shorts: designDoc.whites ? '#f7f7f5' : cw.shorts,
              socks: cw.socks || '',
              numberColour: cur.numberColourChosen
                ? cur.colours.numberColour
                : cw.numberColour || (isPaleHex(cw.main) ? '#17181a' : '#ffffff')
            }
          : cur.colours;

        const nextGk = gkCw
          ? {
              main: gkCw.main,
              contrast: gkCw.contrast,
              trim: gkCw.trim,
              shorts: gkCw.shorts,
              socks: gkCw.socks || '',
              numberColour: cur.numberColourChosen
                ? cur.goalkeeperColours.numberColour
                : gkCw.numberColour || (isPaleHex(gkCw.main) ? '#17181a' : '#ffffff')
            }
          : cur.goalkeeperColours;

        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            kitType: isKeeper && !designDoc.goalkeeperAllowed ? 'outfield' : cur.kitType,
            designId: designDoc._id,
            designIdentifier: designDoc.designIdentifier,
            colourwayId: cw?.id || null,
            colourwayName: cw?.name || 'Brochure default',
            colours: nextColours,
            goalkeeperColours: nextGk
          }
        };
      });
    },
    [activeSportSlug]
  );

  const applyColourway = useCallback(
    (cw) => {
      if (!cw) return;
      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        const isKeeper = activeSportSlug === 'football' && cur.kitType === 'goalkeeper';
        if (isKeeper) {
          return {
            ...prev,
            [activeSportSlug]: {
              ...cur,
              colourwayId: cw.id,
              colourwayName: cw.name,
              goalkeeperColours: {
                main: cw.main,
                contrast: cw.contrast,
                trim: cw.trim,
                shorts: cw.shorts,
                socks: cw.socks || cur.goalkeeperColours.socks,
                numberColour: cur.numberColourChosen
                  ? cur.goalkeeperColours.numberColour
                  : isPaleHex(cw.main)
                  ? '#17181a'
                  : '#ffffff'
              }
            }
          };
        }
        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            colourwayId: cw.id,
            colourwayName: cw.name,
            colours: {
              main: selectedDesign?.whites ? '#f7f7f5' : cw.main,
              contrast: cw.contrast,
              trim: cw.trim,
              shorts: selectedDesign?.whites ? '#f7f7f5' : cw.shorts,
              socks: cw.socks || '',
              numberColour: cur.numberColourChosen
                ? cur.colours.numberColour
                : cw.numberColour || (isPaleHex(cw.main) ? '#17181a' : '#ffffff')
            }
          }
        };
      });
    },
    [activeSportSlug, selectedDesign]
  );

  const updatePartColour = useCallback(
    (partKey, hex) => {
      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        const isKeeper = activeSportSlug === 'football' && cur.kitType === 'goalkeeper';
        const targetKey = isKeeper ? 'goalkeeperColours' : 'colours';
        const updatedColours = { ...cur[targetKey], [partKey]: hex };
        if (partKey === 'main' && !cur.numberColourChosen) {
          updatedColours.numberColour = isPaleHex(hex) ? '#17181a' : '#ffffff';
        }
        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            colourwayName: 'Own colours',
            numberColourChosen: partKey === 'numberColour' ? true : cur.numberColourChosen,
            [targetKey]: updatedColours
          }
        };
      });
    },
    [activeSportSlug]
  );

  const uploadBadge = useCallback(
    async (file) => {
      const objectUrl = URL.createObjectURL(file);
      registerObjectUrl(objectUrl);
      const [{ cleanedImg, removedBackground }, uploadedAsset] = await Promise.all([
        cleanUploadedImage(objectUrl, 'badge'),
        uploadBadgeFile(file, 'leftChest')
      ]);

      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        if (cur.badge?.objectUrl) revokeObjectUrl(cur.badge.objectUrl);
        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            badge: {
              assetId: uploadedAsset._id,
              url: uploadedAsset.storedUrl,
              originalFilename: uploadedAsset.originalFilename,
              objectUrl,
              cleanedImg,
              removedBackground,
              placement: cur.badge?.placement || 'front',
              positionX: cur.badge?.positionX || 0,
              positionY: cur.badge?.positionY || 0,
              scale: cur.badge?.scale || 1
            }
          }
        };
      });
      return uploadedAsset;
    },
    [activeSportSlug]
  );

  const updateBadgeSettings = useCallback(
    (patch) => {
      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        if (!cur.badge) return prev;
        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            badge: { ...cur.badge, ...patch }
          }
        };
      });
    },
    [activeSportSlug]
  );

  const removeBadge = useCallback(() => {
    setSportStates((prev) => {
      const cur = prev[activeSportSlug];
      if (cur.badge?.objectUrl) revokeObjectUrl(cur.badge.objectUrl);
      return {
        ...prev,
        [activeSportSlug]: {
          ...cur,
          badge: null
        }
      };
    });
  }, [activeSportSlug]);

  const uploadSponsor = useCallback(
    async (spot, file) => {
      const curSponsors = sportStates[activeSportSlug].sponsors;
      const isReplacing = Boolean(curSponsors[spot]);
      if (!isReplacing && Object.keys(curSponsors).length >= MAX_SPONSORS) {
        throw new Error(`Maximum of ${MAX_SPONSORS} sponsors reached. Remove one before adding another.`);
      }

      const objectUrl = URL.createObjectURL(file);
      registerObjectUrl(objectUrl);
      const [{ cleanedImg, removedBackground }, uploadedAsset] = await Promise.all([
        cleanUploadedImage(objectUrl, 'sponsor'),
        uploadSponsorFile(file, spot)
      ]);

      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        const prevSpot = cur.sponsors[spot];
        if (prevSpot?.objectUrl) revokeObjectUrl(prevSpot.objectUrl);

        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            sponsors: {
              ...cur.sponsors,
              [spot]: {
                spot,
                spotLabel: SPONSOR_SPOTS.find((s) => s.id === spot)?.label || spot,
                assetId: uploadedAsset._id,
                url: uploadedAsset.storedUrl,
                originalFilename: uploadedAsset.originalFilename,
                objectUrl,
                cleanedImg,
                removedBackground,
                colourMode: prevSpot?.colourMode || 'auto',
                positionX: prevSpot?.positionX || 0,
                positionY: prevSpot?.positionY || 0,
                scale: prevSpot?.scale || 1
              }
            }
          }
        };
      });
      return uploadedAsset;
    },
    [activeSportSlug, sportStates]
  );

  const updateSponsorSettings = useCallback(
    (spot, patch) => {
      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        if (!cur.sponsors[spot]) return prev;
        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            sponsors: {
              ...cur.sponsors,
              [spot]: { ...cur.sponsors[spot], ...patch }
            }
          }
        };
      });
    },
    [activeSportSlug]
  );

  const removeSponsor = useCallback(
    (spot) => {
      setSportStates((prev) => {
        const cur = prev[activeSportSlug];
        const existing = cur.sponsors[spot];
        if (existing?.objectUrl) revokeObjectUrl(existing.objectUrl);
        const nextSponsors = { ...cur.sponsors };
        delete nextSponsors[spot];
        return {
          ...prev,
          [activeSportSlug]: {
            ...cur,
            sponsors: nextSponsors
          }
        };
      });
    },
    [activeSportSlug]
  );

  const updateSportTextField = useCallback(
    (field, value) => {
      setSportStates((prev) => ({
        ...prev,
        [activeSportSlug]: {
          ...prev[activeSportSlug],
          [field]: value
        }
      }));
    },
    [activeSportSlug]
  );

  const value = {
    sports,
    activeSport,
    activeSportSlug,
    selectSport,
    currentKitState,
    visibleDesigns,
    selectedDesign,
    selectKitType,
    selectDesign,
    applyColourway,
    updatePartColour,
    uploadBadge,
    updateBadgeSettings,
    removeBadge,
    uploadSponsor,
    updateSponsorSettings,
    removeSponsor,
    updateSportTextField,
    previewView,
    setPreviewView,
    previewZoom,
    setPreviewZoom,
    loadingSports,
    loadingDesigns,
    apiError,
    activeStep,
    setActiveStep
  };

  return <KitBuilderContext.Provider value={value}>{children}</KitBuilderContext.Provider>;
}

export function useKitBuilder() {
  const ctx = useContext(KitBuilderContext);
  if (!ctx) {
    throw new Error('useKitBuilder must be used within a KitBuilderProvider');
  }
  return ctx;
}
