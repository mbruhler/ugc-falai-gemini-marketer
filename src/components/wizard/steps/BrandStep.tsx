'use client';

import { useState, useEffect } from 'react';
import { useApiKeys } from '@/hooks/useApiKeys';
import { useBrand, BrandFormData } from '@/hooks/useBrand';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ColorPicker } from '@/components/shared/ColorPicker';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { BrandTone, ParseBrandResponse } from '@/types';

interface BrandStepProps {
  onNext: () => void;
  onPrevious: () => void;
}

interface FieldStatus {
  [key: string]: 'ai' | 'manual' | 'missing';
}

export function BrandStep({ onNext, onPrevious }: BrandStepProps) {
  const { getGoogleApiKey } = useApiKeys();
  const { brand, createBrand } = useBrand();

  const [url, setUrl] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [fieldStatus, setFieldStatus] = useState<FieldStatus>({});

  // Form fields
  const [name, setName] = useState('');
  const [tone, setTone] = useState<BrandTone>('professional');
  const [tagline, setTagline] = useState('');
  const [products, setProducts] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [values, setValues] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3b82f6');
  const [secondaryColor, setSecondaryColor] = useState('');
  const [accentColor, setAccentColor] = useState('');

  const [validationError, setValidationError] = useState<string | null>(null);

  // Load existing brand data
  useEffect(() => {
    if (brand) {
      setUrl(brand.url);
      setName(brand.name);
      setTone(brand.tone);
      setTagline(brand.tagline || '');
      setProducts(brand.products.join(', '));
      setTargetAudience(brand.targetAudience || '');
      setValues(brand.values?.join(', ') || '');
      setPrimaryColor(brand.colors.primary);
      setSecondaryColor(brand.colors.secondary || '');
      setAccentColor(brand.colors.accent || '');
    }
  }, [brand]);

  const handleParse = async () => {
    if (!url.trim()) {
      setParseError('Wprowadz URL strony');
      return;
    }

    setIsParsing(true);
    setParseError(null);

    try {
      const response = await fetch('/api/parse-brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.trim(),
          googleApiKey: getGoogleApiKey(),
        }),
      });

      const data: ParseBrandResponse = await response.json();

      if (!response.ok) {
        throw new Error((data as unknown as { error: string }).error || 'Failed to parse');
      }

      // Update form with parsed data
      const newStatus: FieldStatus = {};

      if (data.brand.name) {
        setName(data.brand.name);
        newStatus.name = 'ai';
      } else {
        newStatus.name = 'missing';
      }

      if (data.brand.tone) {
        setTone(data.brand.tone);
        newStatus.tone = 'ai';
      } else {
        newStatus.tone = 'missing';
      }

      if (data.brand.tagline) {
        setTagline(data.brand.tagline);
        newStatus.tagline = 'ai';
      }

      if (data.brand.products.length > 0) {
        setProducts(data.brand.products.join(', '));
        newStatus.products = 'ai';
      } else {
        newStatus.products = 'missing';
      }

      if (data.brand.targetAudience) {
        setTargetAudience(data.brand.targetAudience);
        newStatus.targetAudience = 'ai';
      }

      if (data.brand.values.length > 0) {
        setValues(data.brand.values.join(', '));
        newStatus.values = 'ai';
      }

      if (data.brand.colors.primary) {
        setPrimaryColor(data.brand.colors.primary);
        newStatus.primaryColor = 'ai';
      } else {
        newStatus.primaryColor = 'missing';
      }

      if (data.brand.colors.secondary) {
        setSecondaryColor(data.brand.colors.secondary);
        newStatus.secondaryColor = 'ai';
      }

      if (data.brand.colors.accent) {
        setAccentColor(data.brand.colors.accent);
        newStatus.accentColor = 'ai';
      }

      setFieldStatus(newStatus);
    } catch (error) {
      setParseError(error instanceof Error ? error.message : 'Nieznany blad');
    } finally {
      setIsParsing(false);
    }
  };

  const handleSubmit = () => {
    setValidationError(null);

    // Validation
    if (!name.trim()) {
      setValidationError('Nazwa marki jest wymagana');
      return;
    }

    if (!products.trim()) {
      setValidationError('Lista produktow/uslug jest wymagana');
      return;
    }

    if (!primaryColor.trim()) {
      setValidationError('Kolor glowny jest wymagany');
      return;
    }

    const productList = products.split(',').map(p => p.trim()).filter(p => p);
    if (productList.length === 0) {
      setValidationError('Podaj co najmniej jeden produkt/usluge');
      return;
    }

    const valueList = values.split(',').map(v => v.trim()).filter(v => v);

    const formData: BrandFormData = {
      url: url.trim(),
      name: name.trim(),
      primaryColor: primaryColor.trim(),
      secondaryColor: secondaryColor.trim() || undefined,
      accentColor: accentColor.trim() || undefined,
      tone,
      tagline: tagline.trim() || undefined,
      products: productList,
      targetAudience: targetAudience.trim() || undefined,
      values: valueList.length > 0 ? valueList : undefined,
    };

    createBrand(formData);
    onNext();
  };

  const getFieldIndicator = (field: string) => {
    const status = fieldStatus[field];
    if (status === 'ai') {
      return <span className="text-green-600 text-sm ml-2">✓ AI</span>;
    }
    if (status === 'missing') {
      return <span className="text-amber-600 text-sm ml-2">⚠ Uzupelnij</span>;
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Definiowanie marki</CardTitle>
        <CardDescription>
          Wklej URL strony internetowej marki, aby automatycznie wypelnic formularz.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* URL Input */}
        <div className="space-y-2">
          <Label htmlFor="url">URL strony</Label>
          <div className="flex gap-2">
            <Input
              id="url"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1"
            />
            <Button
              onClick={handleParse}
              disabled={isParsing}
              variant="secondary"
            >
              {isParsing ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Parsowanie...
                </>
              ) : (
                'Parsuj'
              )}
            </Button>
          </div>
          {parseError && (
            <div className="flex items-center gap-2">
              <p className="text-sm text-red-600">{parseError}</p>
              <Button variant="link" size="sm" onClick={handleParse}>
                Sprobuj ponownie
              </Button>
            </div>
          )}
        </div>

        {/* Brand Form */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">
              Nazwa marki <span className="text-red-500">*</span>
              {getFieldIndicator('name')}
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFieldStatus(prev => ({ ...prev, name: 'manual' }));
              }}
              placeholder="Nazwa firmy"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tone">
              Ton komunikacji <span className="text-red-500">*</span>
              {getFieldIndicator('tone')}
            </Label>
            <Select
              value={tone}
              onValueChange={(value: BrandTone) => {
                setTone(value);
                setFieldStatus(prev => ({ ...prev, tone: 'manual' }));
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="formal">Formalny</SelectItem>
                <SelectItem value="casual">Swobodny</SelectItem>
                <SelectItem value="friendly">Przyjazny</SelectItem>
                <SelectItem value="professional">Profesjonalny</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="tagline">
              Slogan/Tagline
              {getFieldIndicator('tagline')}
            </Label>
            <Input
              id="tagline"
              value={tagline}
              onChange={(e) => {
                setTagline(e.target.value);
                setFieldStatus(prev => ({ ...prev, tagline: 'manual' }));
              }}
              placeholder="Slogan marki"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="products">
              Produkty/Uslugi <span className="text-red-500">*</span>
              {getFieldIndicator('products')}
            </Label>
            <Textarea
              id="products"
              value={products}
              onChange={(e) => {
                setProducts(e.target.value);
                setFieldStatus(prev => ({ ...prev, products: 'manual' }));
              }}
              placeholder="Lista produktow lub uslug (oddzielone przecinkami)"
              rows={2}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="targetAudience">
              Grupa docelowa
              {getFieldIndicator('targetAudience')}
            </Label>
            <Input
              id="targetAudience"
              value={targetAudience}
              onChange={(e) => {
                setTargetAudience(e.target.value);
                setFieldStatus(prev => ({ ...prev, targetAudience: 'manual' }));
              }}
              placeholder="Opis grupy docelowej"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="values">
              Wartosci marki
              {getFieldIndicator('values')}
            </Label>
            <Input
              id="values"
              value={values}
              onChange={(e) => {
                setValues(e.target.value);
                setFieldStatus(prev => ({ ...prev, values: 'manual' }));
              }}
              placeholder="Wartosci marki (oddzielone przecinkami)"
            />
          </div>

          <ColorPicker
            label="Kolor glowny"
            value={primaryColor}
            onChange={(value) => {
              setPrimaryColor(value);
              setFieldStatus(prev => ({ ...prev, primaryColor: 'manual' }));
            }}
            required
          />

          <ColorPicker
            label="Kolor drugorzedny"
            value={secondaryColor}
            onChange={(value) => {
              setSecondaryColor(value);
              setFieldStatus(prev => ({ ...prev, secondaryColor: 'manual' }));
            }}
          />

          <ColorPicker
            label="Kolor akcentowy"
            value={accentColor}
            onChange={(value) => {
              setAccentColor(value);
              setFieldStatus(prev => ({ ...prev, accentColor: 'manual' }));
            }}
          />
        </div>

        {validationError && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
            {validationError}
          </div>
        )}

        <div className="flex gap-2">
          <Button variant="outline" onClick={onPrevious}>
            Wstecz
          </Button>
          <Button onClick={handleSubmit} className="flex-1">
            Zapisz i kontynuuj
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
