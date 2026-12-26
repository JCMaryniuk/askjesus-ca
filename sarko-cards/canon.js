// SARKO character canon — stable roster order is part of the saved game format.
// Use the matching firstlight-faces portrait for every new illustration.
// Activity tools never replace a hero's signature gear in the design.
export const canon=Object.freeze([
 ['Sarko','Shepherd','In the storm he is a slight young lion in a plain tunic. He wakes in First Light as a strong golden lion with a full russet mane. He wakes in an ivory tunic with blue and gold embroidery. A white dove appears in the fur on his forehead alone. His paws stay unmarked. In the next room he puts on his ivory and gold armour, fastens his blue cloak and takes up his dove shield.','Shepherd’s sword',1,'Sarko’s dove shield'],
 ['Waiz','Evangelist','Gray wolf with a cream muzzle and amber eyes. Navy scarf and dark steel armor with gold trim. Two separate katanas.','Katana',2],
 ['Diago','Teacher','Brown grizzly with a lighter muzzle and heavy dark bronze armor. Carries one greatsword in both paws.','Greatsword',1],
 ['Isaac','Guardian','Gray rhino with an ivory horn. Royal blue plate with gold edging and a gold star at the shoulder.','Warhammer',1],
 ['Levi','Apostle','White tiger with black stripes and gold eyes. Royal blue armor with gold trim, gold star clasp and a blue cape. No wings or crown.','Longsword',2,'Levi’s star shield'],
 ['Amaya','Spear fighter','Female cheetah with black tear marks and golden spotted fur. Purple cloak with gold embroidery and a gold clasp.','Spear',1],
 ['Naomi','Prophetess','White doe with brown eyes, no antlers, and a dark nose. Ivory robes with gold trim and a round gold clasp.','Crossbow',1],
 ['Hailey','Archer','Female pink axolotl with coral gills and dark eyes. Burgundy cloak with gold trim and a star clasp.','Bow',1]
].map(([name,role,look,weapon,slots,shield])=>Object.freeze({name,role,look,weapon,slots,shield})))
export const antagonists=Object.freeze({
 Malachar:'Black panther with dark armor and violet accents.',
 Rex:'Rex Draconum is a white tiger king with a gold crown, black and gold armor, a dark red cape and a dragon.'
})
