// Télécharge les images des maquettes Stitch dans public/images/ pour ne plus dépendre de Google.
import { mkdir, writeFile } from 'node:fs/promises';

const IMAGES = {
  'accueil.jpg': 'https://lh3.googleusercontent.com/aida/ALJJyrB3rxYTY-SBR8sfY4iHnVRJrqud0sydGeeJjvBvQluWPd538J3ocf9xtX4FEfFMmncDkpOjtLcIA_6xpB9cFNGM5PQO9BYZ0VfC4lSxlwztw7kzm5ampI4CIpG0k3nEnDPUJMtN0i_ZLNEbkjB1BxxzRQDeBnBP8AkCXK1vBI90IlTwEYHwKLzxmBh9h8lplT8dFRPdZmrv71-14MGeLC3pgw2rkjSQ5yPe6EmUxylj0XpT9F4NAqs',
  'cap-sur-demain.jpg': 'https://lh3.googleusercontent.com/aida/ALJJyrBHeV9MWxn2rTRXnJnrf4rhSxpknygphcnTrZIGYADBMwzaGOjhDC13_qZ1AZZeO8N7Gf-nC8t49rAb2uL96f5CP5nSwxKJBIaoJP3xFYafCHoZbL4XXDqZJpjsvE3JOHHVx-bfk9rd71Fw3FEJixg3CDk_1WVSbcgvgsJPO1_nAm80wRmu_Y3gLYy3O_g-WhOkcwyJk6kjZkM2_BFYWKdOAfPsSpGVfuq-30wW41Q8MDvVfLlp-RpLdA',
};

await mkdir(new URL('../public/images/', import.meta.url), { recursive: true });
for (const [name, url] of Object.entries(IMAGES)) {
  const res = await fetch(url);
  if (!res.ok || !String(res.headers.get('content-type')).startsWith('image/')) { console.error(name, 'échec', res.status, res.headers.get('content-type'), '(lien Google qui demande une connexion ?)'); process.exitCode = 1; continue; }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(new URL('../public/images/' + name, import.meta.url), buf);
  console.log(name, 'ok', buf.length, 'octets', res.headers.get('content-type'));
}
