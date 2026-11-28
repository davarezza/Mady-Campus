import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useHeartbeat } from '../../hooks/useHeartbeat';
import { sendJson } from '../../lib/api';

const RADII = [250, 500, 1000, 2000];
const REFRESH_MS = 15_000;

// elemen DOM dibuat manual supaya data server tidak disisipkan sebagai HTML
function pinIcon(imageUrl, isSelf = false) {
    const pin = document.createElement('div');
    pin.className = isSelf ? 'map-pin map-pin-self' : 'map-pin';

    if (imageUrl) {
        const image = document.createElement('img');
        image.src = imageUrl;
        image.alt = '';
        pin.append(image);
    }

    return L.divIcon({ html: pin, className: '', iconSize: [44, 44], iconAnchor: [22, 22] });
}

export default function NearbyMap({ t, avatar }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const layersRef = useRef(null);
    const hasCentered = useRef(false);
    const { position, status, retry } = useGeolocation();
    const [radius, setRadius] = useState(500);
    const [peers, setPeers] = useState([]);

    useEffect(() => {
        const map = L.map(containerRef.current, { zoomControl: false, scrollWheelZoom: false }).setView([-2.5, 118], 4);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);

        mapRef.current = map;
        layersRef.current = L.layerGroup().addTo(map);

        return () => {
            map.remove();
            hasCentered.current = false;
        };
    }, []);

    const fitRadius = () => {
        if (!position) return;
        const center = L.latLng(position.latitude, position.longitude);
        mapRef.current.fitBounds(center.toBounds(radius * 2), { animate: hasCentered.current });
        hasCentered.current = true;
    };

    // pusatkan saat lokasi pertama didapat dan ketika radius diganti,
    // bukan setiap GPS bergerak agar geseran pengguna tidak direset
    useEffect(fitRadius, [radius, Boolean(position)]);

    useEffect(() => {
        const layers = layersRef.current;
        layers.clearLayers();
        if (!position) return;

        const center = [position.latitude, position.longitude];
        L.circle(center, { radius, color: '#1c2520', weight: 1.5, fillColor: '#ffc928', fillOpacity: 0.12 }).addTo(layers);
        L.marker(center, { icon: pinIcon(avatar, true), zIndexOffset: 1000, keyboard: false }).addTo(layers);

        peers.forEach((peer) => {
            L.marker([peer.latitude, peer.longitude], { icon: pinIcon(peer.avatar), keyboard: false }).addTo(layers);
        });
    }, [position, peers, radius, avatar]);

    const loadPeers = () => {
        sendJson('/nearby', 'POST', { ...position, radius })
            .then((data) => setPeers(data.peers))
            .catch(() => setPeers([]));
    };

    useHeartbeat(loadPeers, REFRESH_MS, Boolean(position));

    // muat ulang segera saat radius berubah
    useEffect(() => {
        if (position) loadPeers();
    }, [radius]);

    const message = { loading: t.locating, denied: t.denied, unsupported: t.unsupported }[status];

    return (
        <section>
            {/* isolate: z-index Leaflet tidak boleh menutupi navbar */}
            <div className="relative isolate h-64 overflow-hidden rounded-3xl border-2 border-ink">
                <div ref={containerRef} className="mady-map size-full" />

                <button type="button" onClick={() => setRadius(RADII[(RADII.indexOf(radius) + 1) % RADII.length])} className="absolute top-3 left-3 z-[1000] rounded-full border-2 border-ink bg-white px-3 py-1.5 text-xs font-bold text-[#1c2520]">
                    {radius >= 1000 ? `${radius / 1000} km` : `${radius} m`} {t.radius}
                </button>

                <button type="button" onClick={fitRadius} disabled={!position} aria-label={t.recenter} className="absolute right-3 bottom-6 z-[1000] grid size-10 place-items-center rounded-full border-2 border-ink bg-white text-[#1c2520] disabled:opacity-50">
                    <LocateFixed aria-hidden="true" className="size-5" />
                </button>

                {message && (
                    <div role="status" className="absolute inset-x-3 top-14 z-[1000] rounded-xl border-2 border-ink bg-white p-3 text-center text-xs font-bold text-[#1c2520]">
                        {message}
                        {status === 'denied' && <button type="button" onClick={retry} className="ml-2 underline">{t.allow}</button>}
                    </div>
                )}
            </div>
            {position && <p className="mt-2 text-center text-xs font-bold text-muted">{t.nearby(peers.length)}</p>}
        </section>
    );
}
