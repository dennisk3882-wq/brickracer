# BrickRacer

Standalone Android test build of BrickRacer. Imported snapshot 0.17.17 from the isolated BrickRacer development branch, without the private repository's commit history or other projects.

The original source is reconstructed byte-for-byte from 16 source chunks. The pinned official LDraw library is fetched from LDraw in CI and verified by SHA-256. Rapier is extracted from the original HTML. Original third-party notices and licenses are retained. The public visibility of this repository does not grant an additional license for its own code or third-party assets. LDraw and Rapier retain their respective licenses.

Step 7 is not complete. See STEP7.md. CI builds signed Android debug APKs for testing only, after module and browser integration tests pass.
