'use client';
/**
 * The wizard's "where": the city, the address search, the venue, its area, address and entry note, and
 * the pin. A chunk of its own (wizard.tsx loads it when its step opens), with the geo pickers and the map.
 */
import { type Dispatch, type SetStateAction, useRef } from 'react';
import dynamic from 'next/dynamic';
import { type Lang, pick } from '../copy';
import { FieldLabel, Input } from '../ui/forms';
import { AddressSearch, CityPicker } from '../ui/place-search';
import { type GeoCity, type GeoPlace, takesName, withCity } from '../ui/place-model';
import { STUDIO } from './copy';
import { VenueField } from './fields';
import type { PinPick } from './pin-map';
import type { City, Form, Venue } from './wizard-model';

const PinMap = dynamic(() => import('./pin-map').then((m) => m.PinMap), { ssr: false });

export function WizardPlace({ lang, f, set, cities, setCities, venues, recent }: {
  lang: Lang; f: Form; set: (patch: Partial<Form>) => void; cities: City[]; setCities: Dispatch<SetStateAction<City[]>>; venues: Venue[]; recent: string[];
}) {
  const T = pick(STUDIO, lang);
  const city = cities.find((c) => c.slug === f.city);
  /** The name the last place pick filled the venue with: a name typed over it is kept. */
  const picked = useRef<string | null>(null);
  /** A place from the search: its address, pin, area and city fill the form; its name fills the venue only where it fits. */
  const onPlace = (p: GeoPlace) => {
    const takes = takesName(p, f.venueName, picked.current);
    if (takes) picked.current = p.name;
    const c = p.city;
    if (c) setCities((cs) => withCity(cs, c));
    // A venue's own address and pin win on the server, so a picked address makes this a venue of its own.
    set({ venueId: null, ...(takes ? { venueName: p.name ?? '' } : {}), address: p.address, area: p.area ?? '', lat: p.lat, lng: p.lng, ...(c ? { city: c.slug } : {}) });
  };
  /** A pin moved on the map: its point is kept at once, its address, area and city come when /geo/reverse answers. The venue's name is never touched. */
  const onPin = (p: PinPick) => {
    const pl = p.place;
    const c = pl?.city ?? null;
    if (c) setCities((cs) => withCity(cs, c));
    set({ venueId: null, lat: p.lat, lng: p.lng, ...(pl ? { address: pl.address, area: pl.area ?? '', ...(c ? { city: c.slug } : {}) } : {}) });
  };
  /** A city: a pin in another city is dropped, and the map centres on the new one. */
  const pickCity = (c: GeoCity) => {
    setCities((cs) => withCity(cs, c));
    if (c.slug !== f.city) set({ city: c.slug, lat: null, lng: null });
  };
  return (
    <>
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor="evCity">{T.fCity}</FieldLabel>
      <CityPicker lang={lang} id="evCity" placeholder={T.fCityPh} cities={cities} value={f.city} onPick={pickCity} />
    </div>
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor="evSearch">{T.fSearch}</FieldLabel>
      <AddressSearch lang={lang} id="evSearch" placeholder={T.fSearchPh} near={city?.center} onPlace={onPlace} />
    </div>
    <VenueField lang={lang} venues={venues} recent={recent} value={{ id: f.venueId, name: f.venueName }} onChange={(v) => set({ venueId: v.id, venueName: v.name, ...(v.id ? { city: v.city ?? f.city, address: v.address ?? '', lat: v.lat ?? null, lng: v.lng ?? null } : {}) })} />
    {!f.venueId ? (
      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor="evArea">{T.fArea}</FieldLabel>
        <Input id="evArea" value={f.area} maxLength={60} onChange={(e) => set({ area: e.target.value })} />
      </div>
    ) : null}
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor="evAddr">{T.fAddress}</FieldLabel>
      <Input id="evAddr" value={f.address} maxLength={240} onChange={(e) => set({ address: e.target.value })} />
    </div>
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor="evEntryNote">{T.fEntryNote}</FieldLabel>
      <Input id="evEntryNote" value={f.entryNote} maxLength={200} placeholder={T.fEntryNotePh} onChange={(e) => set({ entryNote: e.target.value })} />
    </div>
    <div className="flex flex-col gap-2">
      <span className="kd-flabel">{T.fPin}</span>
      <PinMap lang={lang} city={city} pin={f.lat !== null && f.lng !== null ? { lat: f.lat, lng: f.lng } : null} onPick={onPin} />
    </div>
    </>
  );
}
