import { Injectable, BadRequestException } from '@nestjs/common';
import * as https from 'https';
import * as http from 'http';

@Injectable()
export class SwaggerParserService {
  async parseFromUrl(url: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const client = url.startsWith('https') ? https : http;
      
      const request = client.get(url, (response) => {
        let data = '';
        
        response.on('data', (chunk) => {
          data += chunk;
        });
        
        response.on('end', () => {
          try {
            const swaggerJson = JSON.parse(data);
            const validatedSwagger = this.validateSwagger(swaggerJson);
            resolve(validatedSwagger);
          } catch (error) {
            reject(new BadRequestException('Invalid JSON response from URL'));
          }
        });
      });
      
      request.on('error', (error) => {
        reject(new BadRequestException(`Failed to fetch from URL: ${error.message}`));
      });
      
      request.setTimeout(10000, () => {
        request.destroy();
        reject(new BadRequestException('Request timeout'));
      });
    });
  }

  validateSwagger(swaggerJson: any): any {
    if (!swaggerJson || typeof swaggerJson !== 'object') {
      throw new BadRequestException('Invalid Swagger JSON format');
    }

    if (!swaggerJson.swagger && !swaggerJson.openapi) {
      throw new BadRequestException('Missing swagger or openapi version');
    }

    if (swaggerJson.swagger && !swaggerJson.swagger.startsWith('2.')) {
      if (!swaggerJson.openapi || !swaggerJson.openapi.startsWith('3.')) {
        throw new BadRequestException('Unsupported Swagger/OpenAPI version');
      }
    }

    if (!swaggerJson.info) {
      throw new BadRequestException('Missing info section');
    }

    if (!swaggerJson.paths) {
      throw new BadRequestException('Missing paths section');
    }

    return swaggerJson;
  }

  extractMetadata(swaggerJson: any): {
    title?: string;
    description?: string;
    version?: string;
    host?: string;
    basePath?: string;
    schemes?: string[];
    tags?: string[];
  } {
    const info = swaggerJson.info || {};
    const tags = swaggerJson.tags?.map(tag => tag.name) || [];

    return {
      title: info.title,
      description: info.description,
      version: info.version,
      host: swaggerJson.host,
      basePath: swaggerJson.basePath,
      schemes: swaggerJson.schemes,
      tags,
    };
  }

  compareSwaggerVersions(oldSwagger: any, newSwagger: any): string[] {
    const changes: string[] = [];

    if (oldSwagger.info?.version !== newSwagger.info?.version) {
      changes.push(`Version updated: ${oldSwagger.info?.version} → ${newSwagger.info?.version}`);
    }

    const oldPaths = Object.keys(oldSwagger.paths || {});
    const newPaths = Object.keys(newSwagger.paths || {});

    const addedPaths = newPaths.filter(path => !oldPaths.includes(path));
    const removedPaths = oldPaths.filter(path => !newPaths.includes(path));

    addedPaths.forEach(path => {
      changes.push(`Added path: ${path}`);
    });

    removedPaths.forEach(path => {
      changes.push(`Removed path: ${path}`);
    });

    const commonPaths = oldPaths.filter(path => newPaths.includes(path));
    commonPaths.forEach(path => {
      const oldMethods = Object.keys(oldSwagger.paths[path] || {});
      const newMethods = Object.keys(newSwagger.paths[path] || {});

      const addedMethods = newMethods.filter(method => !oldMethods.includes(method));
      const removedMethods = oldMethods.filter(method => !newMethods.includes(method));

      addedMethods.forEach(method => {
        if (method !== 'parameters') {
          changes.push(`Added method ${method.toUpperCase()} to ${path}`);
        }
      });

      removedMethods.forEach(method => {
        if (method !== 'parameters') {
          changes.push(`Removed method ${method.toUpperCase()} from ${path}`);
        }
      });
    });

    if (oldSwagger.info?.title !== newSwagger.info?.title) {
      changes.push(`Title updated: ${oldSwagger.info?.title} → ${newSwagger.info?.title}`);
    }

    if (oldSwagger.info?.description !== newSwagger.info?.description) {
      changes.push('Description updated');
    }

    return changes;
  }
}