# School logos

A school shows its logo in the app's school lists when its file is here. Without one it has a round badge with its short
name or initials. There is nothing else to change.

- **File name:** the school's slug and `.png`, in lowercase, exactly as below. For any other school, the slug is in its
  page address: `/search?school=<slug>`.
- **Picture:** square, about 128 x 128 px, under 20 KB. It shows small, in a white circle, so leave a little space
  around it and don't use white parts on a clear background.
- **Only logos we may use.** Get the file from the school, or with its permission.
- The app reads the list of files when it starts or is built: restart `npm run dev` after adding one. `npm test` in
  `server/` fails if a name matches no school.

## The 20 well-known schools

| Short name | School | File name |
| --- | --- | --- |
| UG | University of Ghana | `university-of-ghana.png` |
| KNUST | Kwame Nkrumah University of Science and Technology | `kwame-nkrumah-university-of-science-and-technology.png` |
| UCC | University of Cape Coast | `university-of-cape-coast.png` |
| GCTU | Ghana Communication Technology University | `ghana-communication-technology-university.png` |
| UEW | University of Education, Winneba | `university-of-education-winneba.png` |
| UMaT | University of Mines and Technology | `university-of-mines-and-technology.png` |
| UDS | University for Development Studies | `university-for-development-studies.png` |
| UPSA | University of Professional Studies, Accra | `university-of-professional-studies-accra.png` |
| GIMPA | Ghana Institute of Management and Public Administration | `ghana-institute-of-management-and-public-administration.png` |
| UHAS | University of Health and Allied Science | `university-of-health-and-allied-science.png` |
| UENR | University of Energy and Natural Resources | `university-of-energy-and-natural-resources.png` |
| UniMAC | University of Media, Arts and Communication | `university-of-media-arts-and-communication.png` |
| AAMUSTED | Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development | `akenten-appiah-menka-university-of-skills-training-and-entrepreneurial-development.png` |
| CKT-UTAS | C.K. Tedam University of Technology and Applied Sciences | `c-k-tedam-university-of-technology-and-applied-sciences.png` |
| UBIDS | S.D. Dombo University of Business and Integrated Development Studies | `s-d-dombo-university-of-business-and-integrated-development-studies.png` |
| ATU | Accra Technical University | `accra-technical-university.png` |
| KsTU | Kumasi Technical University | `kumasi-technical-university.png` |
| TTU | Takoradi Technical University | `takoradi-technical-university.png` |
| KTU | Koforidua Technical University | `koforidua-technical-university.png` |
| Ashesi | Ashesi University | `ashesi-university.png` |
