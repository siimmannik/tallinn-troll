// The renderer works out every material's shader settings anew each time the picture goes to
// another target: the rear-view cameras, the reflections and then the screen again. With this
// each material remembers the settings it has had before. Used by build.js.
import {readFileSync} from 'node:fs'
const swaps=[[`			let program = materialProperties.currentProgram;

			if ( needsProgramChange === true ) {

				program = getProgram( material, scene, object );

			}
`,`			if ( needsProgramChange === true ) {

				const instanced = object.isInstancedMesh === true, plain = clipping.numPlanes === 0 && morphTargetsCount === 0 && object.isBatchedMesh !== true;
				let kept = materialProperties.kept;
				if ( kept === undefined || kept.version !== material.version ) { kept = materialProperties.kept = []; kept.version = material.version; materialProperties.now = undefined; }
				if ( materialProperties.now ) materialProperties.now.uniformsList = materialProperties.uniformsList;
				const same = k => k.outputColorSpace === colorSpace && k.toneMapping === toneMapping && k.instancing === instanced && k.instancingColor === ( instanced && object.instanceColor !== null ) && k.skinning === ( object.isSkinnedMesh === true ) && k.vertexAlphas === vertexAlphas && k.vertexTangents === vertexTangents && k.lightsStateVersion === lights.state.version && k.envMap === envMap && k.fog === fog && k.environment === environment;
				const old = plain ? kept.find( same ) : undefined;
				if ( old ) { Object.assign( materialProperties, old ); materialProperties.now = old; }
				else {

					getProgram( material, scene, object );
					if ( plain ) {

						const { currentProgram, uniforms, uniformsList, outputColorSpace, toneMapping, instancing, instancingColor, skinning, vertexAlphas, vertexTangents, lightsStateVersion, envMap, envMapRotation, fog, environment, needsLights } = materialProperties;
						kept.push( materialProperties.now = { currentProgram, uniforms, uniformsList, outputColorSpace, toneMapping, instancing, instancingColor, skinning, vertexAlphas, vertexTangents, lightsStateVersion, envMap, envMapRotation, fog, environment, needsLights } );

					} else materialProperties.now = undefined;

				}

			}

			let program = materialProperties.currentProgram;
`]]
export const quicker={name:'three-patch',setup(b){b.onLoad({filter:/three[\\/]build[\\/]three\.module\.js$/},({path})=>{
 let s=readFileSync(path,'utf8').replace(/\r\n/g,'\n');for(const [a,c] of swaps){if(s.split(a).length!==2)throw Error('three-patch no longer fits this version of three');s=s.replace(a,()=>c)}
 return {contents:s,loader:'js'}
})}}
